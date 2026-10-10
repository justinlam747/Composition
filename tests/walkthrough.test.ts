import { describe, expect, it } from 'vitest';
import { Euler, Quaternion, Vector3 } from 'three';
import { lookWalk, moveWalk, poseFromView, walkQuaternion, type WalkPose } from '../src/core/walkthrough';

const pose = (changes: Partial<WalkPose> = {}): WalkPose => ({ position: [3, 1.7, 4], yaw: 0, pitch: 0, ...changes });
const displacement = (before: WalkPose, after: WalkPose) => new Vector3(...after.position).sub(new Vector3(...before.position));
const forward = (view: WalkPose) => new Vector3(0, 0, -1).applyQuaternion(walkQuaternion(view));

describe('desktop walkthrough', () => {
  it('walks forward, backward, and sideways in the camera heading', () => {
    const initial = pose();
    const aheadStraight = displacement(initial, moveWalk(initial, { forward: 1, right: 0 }, .1));
    expect(aheadStraight.x).toBe(0);
    expect(aheadStraight.y).toBe(0);
    expect(aheadStraight.z).toBeCloseTo(-.18);
    expect(displacement(initial, moveWalk(initial, { forward: -1, right: 0 }, .1)).z).toBeCloseTo(.18);
    expect(displacement(initial, moveWalk(initial, { forward: 0, right: 1 }, .1)).x).toBeCloseTo(.18);
    expect(displacement(initial, moveWalk(initial, { forward: 0, right: -1 }, .1)).x).toBeCloseTo(-.18);
    const turned = pose({ yaw: Math.PI / 2 });
    const ahead = displacement(turned, moveWalk(turned, { forward: 1, right: 0 }, .1));
    expect(ahead.x).toBeCloseTo(-.18);
    expect(ahead.z).toBeCloseTo(0);
    const sideways = displacement(turned, moveWalk(turned, { forward: 0, right: 1 }, .1));
    expect(sideways.x).toBeCloseTo(0);
    expect(sideways.z).toBeCloseTo(-.18);
  });

  it('keeps eye height and horizontal speed while looking up or down', () => {
    for (const pitch of [-1.4, 0, 1.4]) {
      const initial = pose({ yaw: .8, pitch });
      const moved = moveWalk(initial, { forward: 1, right: 0 }, .05);
      expect(moved.position[1]).toBe(initial.position[1]);
      expect(displacement(initial, moved).length()).toBeCloseTo(.09);
      expect(moved.pitch).toBe(pitch);
    }
  });

  it('avoids diagonal speed gain while retaining analog movement strength', () => {
    const initial = pose();
    const straight = displacement(initial, moveWalk(initial, { forward: 1, right: 0 }, .1));
    const diagonal = displacement(initial, moveWalk(initial, { forward: 1, right: 1 }, .1));
    expect(diagonal.length()).toBeCloseTo(straight.length());
    expect(diagonal.x).toBeGreaterThan(0);
    expect(diagonal.z).toBeLessThan(0);
    expect(displacement(initial, moveWalk(initial, { forward: .5, right: 0 }, .1)).length()).toBeCloseTo(straight.length() / 2);
  });

  it('limits stalled frames and accepts a deliberate walking speed', () => {
    const initial = pose();
    expect(moveWalk(initial, { forward: 1, right: 0 }, 5)).toEqual(moveWalk(initial, { forward: 1, right: 0 }, .1));
    expect(displacement(initial, moveWalk(initial, { forward: 1, right: 0 }, .05, 4)).length()).toBeCloseTo(.2);
    expect(moveWalk(initial, { forward: 0, right: 0 }, .1)).toBe(initial);
    expect(moveWalk(initial, { forward: 1, right: 0 }, 0)).toBe(initial);
    expect(moveWalk(initial, { forward: 1, right: 0 }, .1, 0)).toBe(initial);
  });

  it('turns right and down with mouse movement and clamps the vertical view', () => {
    const right = lookWalk(pose(), 100, 0), down = lookWalk(pose(), 0, 100);
    expect(forward(right).x).toBeGreaterThan(0);
    expect(forward(down).y).toBeLessThan(0);
    expect(right.yaw).toBeCloseTo(-.3);
    const upLimit = lookWalk(pose(), 0, -10_000), downLimit = lookWalk(pose(), 0, 10_000);
    expect(upLimit.pitch).toBeCloseTo(85 * Math.PI / 180);
    expect(downLimit.pitch).toBeCloseTo(-85 * Math.PI / 180);
    expect(forward(upLimit).z).toBeLessThan(0);
    expect(forward(downLimit).z).toBeLessThan(0);
  });

  it('ignores invalid input instead of corrupting a live camera', () => {
    const initial = pose();
    for (const invalid of [NaN, Infinity, -Infinity]) {
      expect(lookWalk(initial, invalid, 0)).toBe(initial);
      expect(lookWalk(initial, 0, invalid)).toBe(initial);
      expect(moveWalk(initial, { forward: invalid, right: 0 }, .1)).toBe(initial);
      expect(moveWalk(initial, { forward: 0, right: invalid }, .1)).toBe(initial);
      expect(moveWalk(initial, { forward: 1, right: 0 }, invalid)).toBe(initial);
      expect(moveWalk(initial, { forward: 1, right: 0 }, .1, invalid)).toBe(initial);
    }
    expect(moveWalk(initial, { forward: 1, right: 0 }, -.1)).toBe(initial);
    expect(moveWalk(initial, { forward: 1, right: 0 }, .1, -2)).toBe(initial);
    const malformed = pose({ position: [NaN, 1, 0] });
    expect(moveWalk(malformed, { forward: 1, right: 0 }, .1)).toBe(malformed);
    expect(lookWalk(malformed, 1, 1)).toBe(malformed);
    expect(walkQuaternion(malformed).toArray()).toEqual([0, 0, 0, 1]);
    expect(displacement(initial, moveWalk(initial, { forward: Number.MAX_VALUE, right: Number.MAX_VALUE }, .1)).length()).toBeCloseTo(.18);
  });

  it('does not mutate the previous pose or a source view', () => {
    const position: [number, number, number] = [3, 1.7, 4];
    const rotation = new Quaternion().setFromEuler(new Euler(.3, .7, .2, 'YXZ'));
    const originalQuaternion = rotation.toArray(), originalPosition = [...position];
    const initial = poseFromView(position, rotation), snapshot = structuredClone(initial);
    const moved = moveWalk(initial, { forward: 1, right: 0 }, .1);
    const looked = lookWalk(initial, 20, -10);
    moved.position[0] = 999;
    looked.position[0] = 998;
    expect(initial).toEqual(snapshot);
    expect(position).toEqual(originalPosition);
    expect(rotation.toArray()).toEqual(originalQuaternion);
    expect(initial.position).not.toBe(position);
  });

  it('starts from a camera view with matching heading and pitch while removing roll', () => {
    const camera = new Quaternion().setFromEuler(new Euler(.4, -.8, .6, 'YXZ'));
    const initial = poseFromView([2, 3, 4], camera);
    expect(initial.yaw).toBeCloseTo(-.8);
    expect(initial.pitch).toBeCloseTo(.4);
    expect(forward(initial).distanceTo(new Vector3(0, 0, -1).applyQuaternion(camera))).toBeLessThan(1e-8);
    const unnormalized = new Quaternion(...camera.toArray().map(value => value * 5) as [number, number, number, number]);
    const normalized = poseFromView([2, 3, 4], unnormalized);
    expect(normalized.position).toEqual(initial.position);
    expect(normalized.yaw).toBeCloseTo(initial.yaw);
    expect(normalized.pitch).toBeCloseTo(initial.pitch);
    const vertical = poseFromView([0, 2, 0], new Quaternion().setFromEuler(new Euler(Math.PI / 2, 0, 0, 'YXZ')));
    expect(vertical.pitch).toBeCloseTo(85 * Math.PI / 180);
  });

  it('rejects a camera view that cannot produce a valid walking pose', () => {
    expect(() => poseFromView([NaN, 2, 3], new Quaternion())).toThrow(RangeError);
    expect(() => poseFromView([1, 2, 3], new Quaternion(0, 0, 0, 0))).toThrow(RangeError);
    expect(() => poseFromView([1, 2, 3], new Quaternion(Infinity, 0, 0, 1))).toThrow(RangeError);
  });
});
