# Composition

Stage a 3D scene, animate a character, and move the camera in your browser. Use the finished shot as a motion guide for AI video.

[![Composition demo showing how to build a set, pose a runner, time a jump, and move the camera](docs/demo/preview.webp)](docs/demo/composition.mp4?raw=true)

[**Watch the 20-second demo with sound**](docs/demo/composition.mp4?raw=true) · [Sample scene](docs/demo/leap.scene.json)

## Quickstart

With [Node.js 22 or newer](https://nodejs.org/) installed, start the app in a terminal.

```sh
git clone https://github.com/justinlam747/Composition.git
cd Composition
npm ci
npm run dev
```

Open [127.0.0.1:5173](http://127.0.0.1:5173) in Chrome or Edge. You can edit and play scenes without API keys.

**Try the shot from the demo**

1. Click **New project** → **Create project**.
2. Select **⋯ → Open scene** and load `docs/demo/leap.scene.json` from the cloned folder.
3. Select **Camera view** and press **Space** to play. Open **Animate** to edit the keyframes.

For AI features, copy [`.env.example`](.env.example) to `.env`, add `GEMINI_API_KEY` for Director and `FAL_KEY` for video generation, then restart `npm run dev`.
