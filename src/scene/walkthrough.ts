import type { WalkPose } from '../core/walkthrough';

interface Walkthrough {
  start(): Promise<void>;
  stop(): void;
  pose(): WalkPose | undefined;
}
let current: Walkthrough | undefined;

export function registerWalkthrough(handler: Walkthrough) {
  current = handler;
  return () => { if (current === handler) current = undefined; };
}
export async function startWalkthrough() {
  if (!current) throw new Error('Open the scene editor before walking the environment.');
  await current.start();
}
export function stopWalkthrough() { current?.stop(); }
export function walkthroughPose() {
  const pose = current?.pose();
  return pose ? { ...pose, position: [...pose.position] as WalkPose['position'] } : undefined;
}
