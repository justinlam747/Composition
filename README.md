# Composition

Move your iPhone to control the camera in a 3D scene. Record the movement and edit it on the timeline.

[![Moving an iPhone changes the camera angle on a panda in Composition][preview]][demo]

[Watch the 12-second demo][demo]

[preview]: https://raw.githubusercontent.com/justinlam747/Composition/main/docs/demo/preview.webp?v=c7f4c49
[demo]: https://raw.githubusercontent.com/justinlam747/Composition/main/docs/demo/composition.mp4?v=b8da1ba

## Quickstart

Install [Node.js 22 or newer](https://nodejs.org/) and run these commands.

```sh
git clone https://github.com/justinlam747/Composition.git
cd Composition
npm ci
npm run dev
```

Open [127.0.0.1:5173](http://127.0.0.1:5173) in Chrome or Edge. Select **New project**, then **Create project**.

To record a camera move, follow the [iPhone setup guide](docs/phone-camera.md#setup) and start the app with `npm run dev:phone` instead of `npm run dev`. Pair the phone, select **Set starting pose**, then tap **Record**.

To try the editor without a phone, use **Open scene** in the **Scene menu** to load [the turntable example](docs/demo/turntable.scene.json). Press **Space** to play.
