# Composition Figma workspace

Open the [Composition design file](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe). The workspace covers 37 desktop screen states: the landing page, Projects, Editor tools and timelines, Director, phone pairing, Output, and their principal dialogs. Stable labels such as **F07 Pose Inspector** identify each screen across later revisions.

The [frame and source index](./figma-frames.json) records the actual Figma node IDs, screen states, and application files associated with each frame. The reference table below provides direct links to the captured frames.

## Edit a frame and update the app

1. Open the frame you want to change, using its Fxx label or direct link. Edit its text, layout, spacing, colors, and other editable layers in Figma. Keep the stable Fxx label when renaming the descriptive part of a frame.
2. Ask Codex to inspect that frame and apply the design to Composition. For example: “Look at F07 Pose Inspector in the Composition design file. Use my new control spacing and heading style in the app.” For a narrower change, name the layer or control as well.
3. Codex reads the current frame, checks its mapped components and styles, updates the application, and runs the relevant checks. You review the resulting app change and its local commit.

This is a manual design-to-code workflow. Editing Figma does not automatically modify application files, and application changes do not automatically refresh the Figma frames. When you want the reference updated after an app change, ask Codex to refresh the same Fxx frame and preserve its reference in the index.

## What is editable

Interface text, panels, controls, icons, and layout are editable Figma layers. The Three.js viewport and discrete image/video content are image snapshots inside those layouts. They preserve the screen's visual context; their scene geometry, animation, and playback are edited in Composition's code and data.

The reusable component library currently covers Projects cards and workspace controls. The other referenced screens have native editable layers and can be edited individually. Figma's Starter MCP tool limit stopped further shared-library cleanup and detailed in-Figma audits. Direct editing in Figma remains available; further automated frame inspection and library updates require MCP access to become available again.

Captures use a separate local fixture server and representative scenes. They do not use the user's saved projects or send emails. Generation results are supplied by the repository's test providers; the frame index documents where those results are simplified fixtures. Phone frames show local pairing states. The scope is desktop browser screens, excluding native iPhone and mobile layouts.

## Frame references

<!-- Figma frame references: start -->
Open [F00 · Screen index](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=44-324) for the linked index inside Figma.

| Reference | View |
| --- | --- |
| [F01](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=40-324) | Landing |
| [F02](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=4-1754) | Projects |
| [F03](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=6-272) | Projects Empty |
| [F04](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=7-324) | New Project |
| [F05](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=8-324) | Delete Project |
| [F06](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=11-324) | Scene |
| [F07](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=12-324) | Pose Inspector |
| [F08](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=13-324) | Shot Camera |
| [F09](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=14-324) | Animation Blocks |
| [F10](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=15-324) | Keyframes |
| [F11](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=16-324) | Value Graph |
| [F12](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=17-324) | Velocity |
| [F13](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=18-324) | Scene Objects |
| [F14](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=19-324) | Object Upload |
| [F15](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=20-324) | Generated Object |
| [F16](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=21-324) | Character Generation |
| [F17](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=22-324) | Saved Objects |
| [F18](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=23-324) | Environment (now skyboxes and saved sets) |
| [F19](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=24-324) | Walk Environment (archived) |
| [F20](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=25-324) | Regenerate Object |
| [F21](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=26-324) | Regenerate Motion |
| [F22](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=27-324) | Director |
| [F23](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=28-324) | Director Proposal Preview |
| [F24](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=29-324) | Saved Projects Panel |
| [F25](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=30-324) | Phone Pairing |
| [F26](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=31-324) | Character POV Pairing |
| [F27](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=41-324) | Output Ready |
| [F28](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=42-324) | Output References |
| [F29](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=43-324) | Output Result |
| [F30](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=32-324) | Phone Setup |
| [F31](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=33-324) | Phone Receiver |
| [F06.Menu](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=34-324) | Scene Menu |
| [F06.Help](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=35-324) | Help and Shortcuts |
| [F09.Minimized](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=36-324) | Minimized Timeline |
| [F21.Redefine](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=37-324) | Redefine Motion |
| [F04.Rename](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=38-324) | Rename Project |
| [F06.ClearMotion](https://www.figma.com/design/8QbkXPXUt8ZqyrL9S7GwLe?node-id=39-324) | Clear Motion Dialog |

The JSON index contains each frame’s route, source files, state recipe, and fixture limitations. The original raw Projects captures remain as layout references; these links point to the canonical F02 and F03 component frames.
<!-- Figma frame references: end -->
