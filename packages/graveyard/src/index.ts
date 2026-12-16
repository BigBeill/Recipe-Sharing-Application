// Recipe-Sharing-Application/packages/graveyard/src/index.ts
//
// The generic, SAFE half of the garbage collector.
//
// Rule for this package: it only RECORDS rules. Nothing in here deletes anything.
// backend/ imports this (through its *.schema.ts files), so any delete code placed here
// would be one import away from your guarded services again.
// Every delete lives in garbageCollection/.
//
// Tags used in these files:
//   TODO   → you write this
//   DECIDE → an open design choice; think it through before writing the TODO
//   LEARN  → a concept explained where it matters
//   GUARD  → a safety check, because garbageCollection skips your repository guards

import type { Model } from 'mongoose';

export interface TypeOwnerRule {
  modelName: string;
  collectionName: string;
}

export interface TypeLinkRule {
  childModelName: string;
  childCollectionName: string;
  ownerModelName: string;
  field: string;
}

export interface TypeGraveyardRegistry {
  ownerRules: ReadonlyMap<string, TypeOwnerRule>;
  linkRules: readonly TypeLinkRule[];
}

const registeredOwnerRules = new Map<string, TypeOwnerRule>();
const registeredLinkRules: TypeLinkRule[] = [];

// ─── Wrappers ────────────────────────────────────────────────────────────────

/**
 * Marks a model as an owner, so garbageCollection tombstones it when it's deleted.
 * Returns the model unchanged, so it wraps your existing model(...) call:
 *
 *   export const ModelUser = useGraveyard(model<RecordUser>('User', userSchema));
 *
 * LEARN: earlier, wrapping a compiled model was a problem because Mongoose hooks must be
 * attached before model() runs. With change streams there's no hook to attach (the
 * database itself reports the delete), so wrapping the compiled model works fine.
 */
export function useGraveyard<TModel extends Model<any>>(ownerModel: TModel): TModel {
  // TODO: read the model name and the collection name off `ownerModel`
  //       (look at Model.modelName and Model.collection.collectionName)
  // TODO: add a TypeOwnerRule to registeredOwnerRules, keyed by collection name
  // DECIDE: what should happen if the same collection gets registered twice?
  throw new Error('TODO: useGraveyard');
}

/**
 * Declares that each child document points at its owner through `field`:
 *
 *   export const ModelImageReference = linkGraveyard(model('ImageReference', imageReferenceSchema), ModelUser, 'owner');
 *
 * Passing the owner MODEL (not a string like 'users') means the owner can't be misspelled.
 *
 * DECIDE: that example makes features/images/domain import from features/users/domain.
 *         Is a cross-feature import OK in your architecture? If not, how else could the
 *         owner be named without going back to a typo-prone string?
 */
export function linkGraveyard<TModel extends Model<any>>(
  childModel: TModel,
  ownerModel: Model<any>,
  field: string,
  // TODO (typing): make a typo like 'onwnerId' a compile error.
  // Hint: a conditional type with `infer` can pull the raw document type out of TModel,
  // and then `keyof` gives you the allowed field names.
): TModel {
  // TODO: build a TypeLinkRule from the two models and the field, and push it onto registeredLinkRules
  // DECIDE: should this also check at startup that `field` really exists on the child's schema?
  //         (a TypeScript check disappears at runtime; a schema check doesn't)
  throw new Error('TODO: linkGraveyard');
}

/** Everything registered so far in THIS process. */
export function getGraveyardRegistry(): TypeGraveyardRegistry {
  return { ownerRules: registeredOwnerRules, linkRules: registeredLinkRules };
}
