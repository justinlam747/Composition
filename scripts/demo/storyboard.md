# Record a camera move

## Source audit

The old demo rotated a model using two keyframes. It never moved the
camera. Replace all five actions, the turntable model and the cursor overlay.

The wide shot in `P9250820.MOV` shows the operator, iPhone and laptop in
one frame. Skip the empty desk, walk-in, pauses and walk-out. Use the
close-up of the Record tap in `Twitter Demo No Border(1).mp4`. Omit its
title, pairing details, generated video and end card.

## Shared layout

Use one white 1408 × 896 canvas with 64 px side and bottom margins. Set
one left-aligned heading in black 30 px Inter 500, centred vertically in
the top 112 px. Both recordings occupy (64, 112) at 1280 × 720. Keep the
same fixed crop for both wide shots. Keep the room monochrome and retain
the colour of the phone and laptop displays.

Cut picture and heading together. The close-up shows where to tap.
The return to the wide shot makes the physical movement easy to follow.
Keep each screen in its original recording so the response stays in sync
with the operator. No added sound, pointer, device frame or transition.

## Storyboard

| Time in seconds | Heading | Action |
| --- | --- | --- |
| 0 to 3.8 | Frame the shot with your iPhone | The operator extends the phone towards the laptop. The virtual camera moves closer to the panda. |
| 3.8 to 6.8 | Tap Record on the phone | Cut to the operator pressing Record. Both displays show the shot changing together. |
| 6.8 to 12 | The virtual camera follows your phone | Return to the operator. Keep the full sweep and the resulting change of angle visible through the end of the take. |

## Render

Use Node.js 22 or newer from the repository root. The two source videos
stay local. The font is only needed for rendering.

```sh
npm ci
npm install --no-save --package-lock=false @fontsource/inter@5.3.2
npx playwright install chromium
node scripts/demo/record.mjs "/path/to/P9250820.MOV" "/path/to/Twitter Demo No Border(1).mp4"
```

Check the full MP4 at normal speed and the looping WebP at README width.
Verify both cuts, the tap and the change of framing on the laptop.
