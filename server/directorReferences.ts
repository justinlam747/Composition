import type { DirectorAction, DirectorInput } from '../src/core/director';
import { AppError, type FileStore } from './storage';

export async function validateDirectorReferences(store: FileStore, input: DirectorInput) {
  const assets = await Promise.all((input.references ?? []).map(ref => store.requireAsset(ref.assetId, 'reference')));
  if (new Set(input.references?.map(ref => ref.assetId)).size !== assets.length) throw new AppError(400, 'DUPLICATE_REFERENCE', 'Attach each reference image once.');
  if (assets.some(asset => !['image/png', 'image/jpeg', 'image/webp'].includes(asset.mimeType)) || assets.reduce((sum, asset) => sum + asset.size, 0) > 30_000_000) {
    throw new AppError(400, 'INVALID_REFERENCE', 'Choose PNG, JPEG or WebP references totaling under 30 MB.');
  }
}

export function routeDirectorReferences(input: DirectorInput, actions: DirectorAction[]): DirectorAction[] {
  const refs = input.references ?? [];
  const available = new Set([...refs.map(ref => ref.assetId), ...input.project.objects.flatMap(object => object.referenceAssetIds)]);
  const referenceDirected = /\b(?:reference|image|photo|picture|attached|this)\b/i.test(input.text);
  return actions.map(action => {
    if (action.kind !== 'generate_object') return action;
    if (action.sourceAssetId && !available.has(action.sourceAssetId)) throw new AppError(400, 'UNKNOWN_REFERENCE', 'The proposed reference was not attached to this request or present in this scene.');
    const sourceAssetId = action.sourceAssetId ?? (refs.length === 1 && referenceDirected ? refs[0].assetId : undefined);
    if (!sourceAssetId && refs.length > 1 && referenceDirected) throw new AppError(400, 'REFERENCE_AMBIGUOUS', 'Which reference should this task use? Name the image in your request.');
    return { ...action, ...(sourceAssetId ? { sourceAssetId } : {}) };
  });
}
