# Walking inside a Gaussian splat

Composition renders World Labs environments as SPZ Gaussian splats in the same Three.js scene as characters and props. Director can generate a world from an image or description; the server caches its splat, optional collider GLB, and thumbnail locally. Saved sets reuse those assets. Current generation selects the 500k resolution, falling back to 100k, and validates a maximum of 600,000 splats. Environment transforms, metric scale, and ground offset align the world with the characters.

## Desktop exploration

1. Open a scene containing an applied Gaussian environment, or create one through Director and apply it.
2. Open **Objects → Environment → Walk environment**.
3. Use **WASD** or **arrow keys** to move forward, backward, and sideways. Hold **Shift** to move faster. Drag the mouse with the left button to look around.
4. Press **Escape** or choose **Exit walkthrough** to return to editing. Changing browser focus, hiding the tab, or leaving the editor also ends the walk and clears held movement keys.

Walking starts at the selected visible humanoid's eyes, or the first visible humanoid if a different object is selected. In a character-free scene it starts near the environment origin, 1.65 meters above the placement surface. Mouse look drops camera roll and keeps movement horizontal at the starting eye height. Diagonal movement has the same speed as straight movement. The desktop walk is temporary exploration: it does not move the character, create a film camera, change existing camera keys, record animation, or create undo/history entries. Editor shortcuts and editing controls are suspended while walking.

## iPhone character POV

The [ARKit phone connection](phone-camera.md#character-pov-first-connection) uses the same rendered environment. Choose **Phone camera → Character POV**, select a humanoid, pair the companion, and set the starting pose. Phone orientation controls the character's gaze; tracked physical translation drives independent forward, backward, and sideways root movement. Record a POV performance to save editable root and head motion. An existing film camera remains independent and appears in an inset. The desktop walkthrough must end before starting phone control.

## Current boundaries

Both modes can visually enter a splat world. They do not yet provide a physical walkable world: walls do not block movement, there is no gravity, stairs or terrain following, and splat quality can degrade when viewed from unseen angles. The downloaded collider is currently used for object placement and character-free spawn placement, not locomotion. Desktop walking maintains a fixed eye height; phone POV maintains the character's starting root height. Neither infers feet or torso motion from the phone or adds a gait.

Local SPZ/PLY file import, choosing a custom spawn point, collision-aware navigation, hand capture, and external tracking-assistant cameras remain future work. Current environments come through World Labs generation and saved sets. Existing cached worlds can be explored without creating another paid generation. Synthetic movement tests verify renderer/input integration, not physical iPhone accuracy or live preview latency.
