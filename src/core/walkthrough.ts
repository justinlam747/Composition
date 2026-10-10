import { Euler, Quaternion } from 'three';
import type { Vec3 } from './project';

export interface WalkPose { position: Vec3; yaw: number; pitch: number }

const PITCH_LIMIT = 85 * Math.PI / 180;
const finitePosition = (position: Vec3) => position.length === 3 && position.every(Number.isFinite);
const finitePose = (pose: WalkPose) => finitePosition(pose.position) && Number.isFinite(pose.yaw) && Number.isFinite(pose.pitch);
const clampPitch = (pitch: number) => Math.max(-PITCH_LIMIT, Math.min(PITCH_LIMIT, pitch));

/** Walking cameras look along local -Z, with yaw around the world's upright axis. */
export function walkQuaternion(pose: WalkPose): Quaternion {
  if (!finitePose(pose)) return new Quaternion();
  return new Quaternion().setFromEuler(new Euler(pose.pitch, pose.yaw, 0, 'YXZ'));
}

export function lookWalk(pose: WalkPose, dx: number, dy: number): WalkPose {
  if (!finitePose(pose) || !Number.isFinite(dx) || !Number.isFinite(dy)) return pose;
  const yaw = pose.yaw - dx * .003;
  if (!Number.isFinite(yaw)) return pose;
  return { position: [...pose.position], yaw, pitch: clampPitch(pose.pitch - dy * .003) };
}

/** Move on the horizontal plane; looking up or down never changes walking height. */
export function moveWalk(pose: WalkPose, input: { forward: number; right: number }, dt: number, speed = 1.8): WalkPose {
  if (!finitePose(pose) || !Number.isFinite(input.forward) || !Number.isFinite(input.right)
    || !Number.isFinite(dt) || !Number.isFinite(speed) || dt < 0 || speed < 0) return pose;
  if (dt === 0 || speed === 0 || (input.forward === 0 && input.right === 0)) return pose;
  // Bound the input before normalizing, including unusually large finite values.
  const extent = Math.max(1, Math.abs(input.forward), Math.abs(input.right));
  let forward = input.forward / extent, right = input.right / extent;
  const length = Math.hypot(forward, right);
  if (length > 1 || extent > 1) { forward /= length; right /= length; }
  const distance = speed * Math.min(dt, .1), sin = Math.sin(pose.yaw), cos = Math.cos(pose.yaw);
  const position: Vec3 = [
    pose.position[0] + (right * cos - forward * sin) * distance,
    pose.position[1],
    pose.position[2] + (-right * sin - forward * cos) * distance,
  ];
  return finitePosition(position) ? { ...pose, position } : pose;
}

/** Enter walking from an editor view without carrying its roll into mouse look. */
export function poseFromView(position: Vec3, quaternion: Quaternion): WalkPose {
  const components = quaternion.toArray(), extent = Math.max(...components.map(Math.abs));
  if (!finitePosition(position) || !components.every(Number.isFinite) || extent === 0) {
    throw new RangeError('Walking needs a finite camera position and nonzero quaternion.');
  }
  const normalized = new Quaternion(...components.map(value => value / extent) as [number, number, number, number]).normalize();
  const rotation = new Euler().setFromQuaternion(normalized, 'YXZ');
  return { position: [...position], yaw: rotation.y, pitch: clampPitch(rotation.x) };
}
