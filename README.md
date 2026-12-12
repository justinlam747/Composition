# Composition

Stage and animate 3D scenes in your browser.

[![Animate a camera model with two rotation keyframes in Composition](docs/demo/preview.webp)](docs/demo/composition.mp4?raw=true)

[Watch the 18-second demo](docs/demo/composition.mp4?raw=true)

## Quickstart

Install [Node.js 22 or newer](https://nodejs.org/) and run these commands.

```sh
git clone https://github.com/justinlam747/Composition.git
cd Composition
npm ci
npm run dev
```

Open [127.0.0.1:5173](http://127.0.0.1:5173) in Chrome or Edge. You can edit and play scenes without API keys.

1. Select **New project**, then **Create project**.
2. In the **Scene menu**, choose **Open scene** and load [docs/demo/turntable.scene.json](docs/demo/turntable.scene.json).
3. Press **Space** to play the rotation. Select **Animate** to edit the keyframes.
