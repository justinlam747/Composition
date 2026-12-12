# Composition demo

## Audit of the previous cut

| Seconds | What to remove and why |
| --- | --- |
| 0 to 2 | The logo, framing marks, ruler and shot name delay the first edit. |
| 2 to 4 | Set changes skip the user's input. The coloured wipe, numbering and progress bars compete with the scene. |
| 4 to 6 | The cropped pose panel and zoom separate the controls from the character. |
| 6 to 9 | Scrubbing an existing curve does not show how the timing was set. |
| 9 to 12 | The camera plays an existing move. Branding and a change of scale interrupt the edit. |
| 12 to 17 | A full-screen render replaces the editor. Time labels, spheres and coloured scenery distract from the motion. |
| 17 to 20 | The closing prompt, logo and replay add no new action. |

## Shared layout

Use one silent 30 fps take. On a white (#FFFFFF) 1088 × 800 canvas, set a
single black (#000000) action heading in Inter 500 at 24 px. Left-align it
at x 48 in an 88 px line box. Keep the live editor at (48, 88), 992 × 664,
with 48 px to either side and below. Capture at 1.5× resolution.

Keep the model in the left part of the viewport, clear of the inspector.
Keep the timeline open. Preserve the editor's colours, controls and type.
Only the pointer moves between controls. Cut the heading in place as each
action starts. No cover, soundtrack, annotations or closing screen.

## Storyboard

Start with the film camera in the manual keyframe editor with no keys.
Use the same framing for the full take.

| Seconds | Heading | Action and purpose |
| --- | --- | --- |
| 0 to 3 | Select the Rotation track | Click Rotation in the timeline to expose the model's three rotation fields. |
| 3 to 5.5 | Add a keyframe at 0 seconds | Click Add key. Hold on the first marker and the initial angle. |
| 5.5 to 9 | Drag the playhead to 4 seconds | Scrub to the right edge. Show the time changing while the model stays still. |
| 9 to 12.5 | Set the Y rotation to 360° | Select Y, type 360 and press Enter. Hold on the second marker, then dismiss the controls. |
| 12.5 to 18 | Play the full rotation | Click Play at 13.5 seconds. Let the model turn once in four seconds, then hold the final pose for half a second. |

## Reproduce the recording

Run from the repository root after `npm ci`. The two font packages are only
needed for recording. The script starts its own local Vite server and opens
a fresh Chromium profile.

```sh
npm install --no-save --package-lock=false @fontsource/inter@5.3.2 @fontsource/manrope@5.3.2
npx playwright install chromium
node scripts/demo/record.mjs
```

The recorder opens a copy of `docs/demo/turntable.scene.json` without its
tracks. It checks the keys entered through the editor against the saved
scene and checks playback timing before encoding `composition.mp4` and
`preview.webp` in the same folder. Review the entire MP4 at normal speed
and the looping preview at README width.
