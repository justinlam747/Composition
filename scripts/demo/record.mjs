import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import ffmpeg from 'ffmpeg-static';
import { layout, renderHeadings } from './layout.mjs';

const [wide, close] = process.argv.slice(2);
if (!wide || !close) throw new Error('Pass the wide MOV and the close-up MP4. See scripts/demo/storyboard.md.');

const fps = 30;
const sources = {
  wide: { path: resolve(wide), crop: '1408:792:0:62', rate: 60000 / 1001 },
  close: { path: resolve(close), crop: '1280:720:0:0', rate: 30000 / 1001 },
};
// Use source frame numbers at the cut points to exclude the logo and pairing screen.
const cuts = [
  { source: sources.wide, start: 364, frames: 114, heading: 'Frame the shot with your iPhone' },
  { source: sources.close, start: 30, frames: 90, heading: 'Tap Record on the phone' },
  { source: sources.wide, start: 962, frames: 156, heading: 'The virtual camera follows your phone' },
];

// The room is warm and dim. Keep the cool displays and red recording controls
// in colour, and lift the shadows in the monochrome parts of both recordings.
function displayGrade() {
  const size = 33;
  const lines = [`LUT_3D_SIZE ${size}`];
  const ramp = value => Math.max(0, Math.min(1, value));
  for (let i = 0; i < size ** 3; i++) {
    const rgb = [0, 1, 2].map(axis => Math.floor(i / size ** axis) % size / (size - 1));
    const [r, g, b] = rgb;
    const luma = .2126 * r + .7152 * g + .0722 * b;
    const screen = ramp((b - r) * 32) * ramp((luma - .16) * 10);
    const record = ramp((r - g - .1) * 9) * ramp((b - g + .04) * 16);
    const colour = Math.max(screen, record);
    const grey = ramp(1.105 * luma ** .73 - .047);
    lines.push(rgb.map(value => (colour * value + (1 - colour) * grey).toFixed(5)).join(' '));
  }
  return lines.join('\n') + '\n';
}

function cutFilter({ source, frames }, index) {
  const { width, height, margin, header, type } = layout;
  const canvas = `${width + 2 * margin}:${height + header + margin}`;
  return `[${index}:v]crop=${source.crop},framestep=${Math.round(source.rate / fps)},trim=end_frame=${frames},` +
    `settb=1/${fps},setpts=N,hqdn3d=6:5:7:6,scale=${width}:${height}:flags=lanczos,` +
    `format=rgb24,lut3d=display.cube,scale=out_color_matrix=bt709,format=yuv420p,` +
    `pad=${canvas}:${margin}:${header}:${type.paper},setsar=1[video${index}];` +
    `[video${index}][${index + cuts.length}:v]overlay=0:0[cut${index}]`;
}

const directory = mkdtempSync(join(tmpdir(), 'composition-demo-'));
function run(args) {
  execFileSync(ffmpeg, ['-v', 'error', '-y', ...args], { cwd: directory, stdio: 'inherit' });
}
try {
  await renderHeadings(cuts, directory);
  writeFileSync(join(directory, 'display.cube'), displayGrade());
  const inputs = cuts.flatMap(({ source, start }) => ['-ss', String(start / source.rate), '-i', source.path]);
  const headers = cuts.flatMap((_, index) => ['-i', `${index}.png`]);
  const sequence = cuts.map((_, index) => `[cut${index}]`).join('');
  const filter = cuts.map(cutFilter).join(';') + `;${sequence}concat=n=${cuts.length}:v=1:a=0[out]`;
  run([...inputs, ...headers, '-filter_complex', filter, '-map', '[out]', '-an', '-map_metadata', '-1',
    '-r', String(fps), '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', 'composition.mp4']);
  run(['-i', 'composition.mp4', '-vf', 'fps=15,scale=880:560:flags=lanczos',
    '-loop', '0', '-c:v', 'libwebp_anim', '-quality', '80', 'preview.webp']);
  for (const file of ['composition.mp4', 'preview.webp']) copyFileSync(join(directory, file), join('docs/demo', file));
} finally {
  rmSync(directory, { recursive: true, force: true });
}
