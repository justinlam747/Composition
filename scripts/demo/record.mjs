import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import ffmpeg from 'ffmpeg-static';
import { createServer } from 'vite';
import { cutHeading, openLayout, showPointer } from './layout.mjs';

const output = 'docs/demo';
const project = JSON.parse(readFileSync(`${output}/turntable.scene.json`, 'utf8'));
const { fps, duration } = project;
const framing = { origin: [700, 300], orbit: [701, 324], pan: [571, 82], settleFrames: 135, pointer: [300, 520] };
const timing = {
  select: 0, rotate: 1.5,
  key: 3, add: 4.1,
  scrub: 5.5, drag: 6.5, release: 8.3,
  edit: 9, focus: 9.8, type: 10.2, digit: .2, commit: 11, dismiss: 12,
  preview: 12.5, play: 13.5, hold: .5,
};
const frame = seconds => Math.round(seconds * fps);
const millis = index => Math.round(index * 1000 / fps);

async function prepare(page, app) {
  const button = name => app.getByRole('button', { name, exact: true });
  await app.evaluate(async () => {
    const { studio } = await import('/src/core/store.ts');
    studio.patch({ showGrid: false, loop: false });
    await document.fonts.ready;
  });
  await button('Animate').click();
  await button(project.objects[0].name).click();
  await page.keyboard.press('Escape');

  // Frame once, then let OrbitControls finish damping before the first frame.
  await page.mouse.move(...framing.origin);
  await page.mouse.down();
  await page.mouse.move(...framing.orbit);
  await page.mouse.up();
  await page.mouse.down({ button: 'right' });
  await page.mouse.move(...framing.pan);
  await page.mouse.up({ button: 'right' });
  await app.evaluate(async count => {
    for (let i = 0; i < count; i++) await new Promise(requestAnimationFrame);
  }, framing.settleFrames);
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  await showPointer(app);
}

// One clock drives the editor, pointer, headings and output frames. Reuse stills during holds.
function recorder(page, directory) {
  let next = 0;
  let pointer = framing.pointer;
  const path = index => join(directory, `${index}.png`);
  async function capture() {
    await page.clock.fastForward(millis(next + 1) - millis(next));
    await page.screenshot({ path: path(next++), animations: 'disabled' });
  }
  function hold(until) {
    assert(next <= frame(until), 'Overlapping actions');
    while (next < frame(until)) {
      copyFileSync(path(next - 1), path(next));
      next++;
    }
  }
  async function cut(at, text) {
    hold(at);
    console.log(at, text);
    await cutHeading(page, text);
  }
  async function move(target, until) {
    const from = next;
    const count = frame(until) - from;
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const ease = t * t * (3 - 2 * t);
      await page.mouse.move(...pointer.map((v, axis) => v + (target[axis] - v) * ease));
      await capture();
    }
    await page.mouse.move(...target);
    pointer = target;
  }
  async function click(control, at) {
    const { x, y, width, height } = await control.boundingBox();
    await move([x + width / 2, y + height / 2], at);
    await page.mouse.down();
    await page.mouse.up();
    await capture();
  }
  return { cut, click, move, capture, hold };
}

async function record(page, app, directory) {
  const { cut, click, move, capture, hold } = recorder(page, directory);
  const t = timing;
  await cut(t.select, 'Select the Rotation track');
  await click(app.locator('.lane-label').filter({ hasText: 'Rotation' }), t.rotate);
  await cut(t.key, 'Add a keyframe at 0 seconds');
  await click(app.locator('.timeline-actions').getByRole('button', { name: 'Add key' }), t.add);

  await cut(t.scrub, `Drag the playhead to ${duration} seconds`);
  const scrubber = app.getByLabel('Timeline playhead');
  const { x, y, width, height } = await scrubber.boundingBox();
  await move([x + 2, y + height / 2], t.drag);
  await page.mouse.down();
  await move([x + width - 1, y + height / 2], t.release);
  await page.mouse.up();
  await capture();
  assert.equal(Number(await scrubber.inputValue()), duration);

  await cut(t.edit, 'Set the Y rotation to 360°');
  await click(app.getByLabel('rotation Y', { exact: true }), t.focus);
  await page.keyboard.press('Control+a');
  await capture();
  for (const [i, digit] of [...'360'].entries()) {
    hold(t.type + i * t.digit);
    await page.keyboard.type(digit);
    await capture();
  }
  hold(t.commit);
  await page.keyboard.press('Enter');
  await capture();
  const tracks = await app.evaluate(async () => (await import('/src/core/store.ts')).studio.get().project.tracks);
  // The editor assigns a fresh ID to each new keyframe.
  const withoutIds = list => list.map(track => ({
    ...track, keys: track.keys.map(({ id, ...key }) => key),
  }));
  assert.deepEqual(withoutIds(tracks), withoutIds(project.tracks));
  hold(t.dismiss);
  await page.keyboard.press('Escape');
  await capture();

  await cut(t.preview, 'Play the full rotation');
  await click(app.getByRole('button', { name: 'Play timeline' }), t.play);
  for (let i = 1; i <= frame(duration); i++) {
    await capture();
    const actual = Number(await scrubber.inputValue());
    assert(Math.abs(actual - i / fps) <= 1 / fps + .001, 'Playback lost sync');
  }
  assert.equal(Number(await scrubber.inputValue()), duration);
  hold(t.play + duration + t.hold);
}

function encode(directory) {
  const run = args => execFileSync(ffmpeg, ['-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });
  run(['-framerate', String(fps), '-i', join(directory, '%d.png'), '-vf',
    'scale=out_color_matrix=bt709,format=yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-colorspace', 'bt709', '-c:v', 'libx264', '-crf', '17', '-movflags', '+faststart', `${output}/composition.mp4`]);
  run(['-i', `${output}/composition.mp4`, '-vf', 'fps=15,scale=952:700:flags=lanczos',
    '-loop', '0', '-c:v', 'libwebp_anim', '-quality', '86', `${output}/preview.webp`]);
}

const directory = mkdtempSync(join(tmpdir(), 'composition-demo-'));
const server = await createServer({ server: { host: '127.0.0.1', port: 5195, strictPort: false, hmr: false } });
try {
  await server.listen();
  const browser = await chromium.launch({ channel: 'chromium', args: ['--enable-unsafe-swiftshader'] });
  try {
    const { page, app } = await openLayout(browser, server.resolvedUrls.local[0], project);
    await prepare(page, app);
    await record(page, app, directory);
  } finally {
    await browser.close();
  }
  encode(directory);
} finally {
  await server.close();
  rmSync(directory, { recursive: true, force: true });
}
