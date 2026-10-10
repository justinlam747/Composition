import { afterEach, expect, it } from 'vitest';
import { makeProject } from '../src/core/project';
import { studio } from '../src/core/store';

afterEach(() => studio.openProject(makeProject()));

it('keeps walkthrough state transient and resets it when opening a project', () => {
  studio.openProject(makeProject());
  const project = studio.get().project;
  studio.patch({ walkthrough: true });
  expect(studio.get().project).toBe(project);
  expect(studio.get().undoCount).toBe(0);
  studio.openProject(project);
  expect(studio.get().walkthrough).toBe(false);
});

it('blocks environment changes and Director application during a walkthrough', () => {
  studio.openProject(makeProject());
  const project = studio.get().project;
  studio.patch({ walkthrough: true });
  expect(studio.directorBusy()).toBe(true);
  expect(() => studio.setEnvironment(undefined)).toThrow('walkthrough');
  expect(studio.get().project).toBe(project);
  expect(studio.get().undoCount).toBe(0);
  studio.patch({ walkthrough: false });
  expect(studio.directorBusy()).toBe(false);
});

it('leaves staged Director adjustments unchanged during a walkthrough', () => {
  const project = makeProject(); studio.openProject(project);
  studio.previewDirector('walk-test', project);
  const preview = studio.get().preview;
  studio.patch({ walkthrough: true });
  studio.updateDirectorStage({ objectId: project.objects[0].id, position: [4, 0, 0] });
  expect(studio.get().preview).toBe(preview);
});
