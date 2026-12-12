import { useEffect, useState } from 'react';
import { api } from '../core/api';
import { saveCurrentProject } from '../core/projectSession';
import type { SavedSet } from '../core/sets';
import { studio, useStudio } from '../core/store';

export default function SavedSetsPanel() {
  const editor = useStudio(), projectId = editor.project.id;
  const [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const [name, setName] = useState(''), [sets, setSets] = useState<SavedSet[]>([]);
  useEffect(() => { let alive = true;
    api.sets().then(value => { if (alive) setSets(value); }).catch(reason => { if (alive) setError(reason.message); });
    return () => { alive = false; };
  }, []);
  const blocked = busy || editor.exporting || editor.phoneControl || !!editor.preview;
  async function run(action: () => Promise<void>) {
    if (busy) return; setBusy(true); setError('');
    try { await action(); } catch (reason) { setError((reason as Error).message); } finally { setBusy(false); }
  }
  async function saveSet() {
    const set = await api.saveSet(name.trim() || editor.project.name, editor.project);
    setSets(items => [set, ...items]);
  }
  async function createShot(id: string) {
    await saveCurrentProject();
    if (studio.get().project.id !== projectId) return;
    const shot = await api.shotFromSet(id);
    if (studio.get().project.id === projectId) studio.openProject(shot);
  }
  return <section className="panel-section saved-sets" aria-label="Saved sets">
    <h3>Saved sets</h3>
    <fieldset className="objects-edit" disabled={blocked}>
      <label className="field-label">Set name<input aria-label="Set name" value={name} maxLength={120} onChange={event => setName(event.target.value)} placeholder={editor.project.name} /></label>
      <button className="button secondary" onClick={() => void run(saveSet)}>Save current set</button>
      <p className="panel-copy">Saves the first-frame arrangement. New shots share assets and have independent edits, with no animation or output history.</p>
      {sets.map(set => <div key={set.id} className="saved-set">
        <span>{set.name}</span>
        <button className="button secondary" onClick={() => void run(() => createShot(set.id))}>Create shot</button>
      </div>)}
    </fieldset>
    {error && <p role="alert" className="inline-error">{error}</p>}
  </section>;
}
