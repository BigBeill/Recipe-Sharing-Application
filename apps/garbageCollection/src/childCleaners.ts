// Recipe-Sharing-Application/garbageCollection/src/childCleaners.ts
//
// Privileged delete code: no repository guards, no Awilix request scope.
// It lives ONLY in garbageCollection/, so backend can't import it by mistake.

import type { Connection, Types } from 'mongoose';
import type { TypeLinkRule } from '@internal/graveyard';

export type TypeChildCleaner = (
  connection: Connection,
  linkRule: TypeLinkRule,
  deadOwnerId: Types.ObjectId,
) => Promise<void>;

/** Plain children: delete every document whose `linkRule.field` equals deadOwnerId. */
export const defaultChildCleaner: TypeChildCleaner = async (connection, linkRule, deadOwnerId) => {
  // GUARD: refuse to run without a real deadOwnerId.
  //        Try it on scratch data first: what does deleteMany({ [field]: undefined }) match?
  // TODO: delete from linkRule.childCollectionName where linkRule.field equals deadOwnerId
  //
  // DECIDE: go through the Mongoose model (casts values, but the model must be compiled in
  //         this process) or the raw collection by name (no casting at all)?
  //
  // LEARN: if this child is ALSO an owner (wrapped with useGraveyard), the deletes you make
  //        here show up on the change stream like any other delete. The listener then
  //        tombstones them, and the next sweep cleans up THEIR children. That's your cascade,
  //        and you don't have to write it yourself.
  throw new Error('TODO: defaultChildCleaner');
};

/**
 * Children that need more than a plain delete, keyed by child model name.
 * Anything not listed here falls back to defaultChildCleaner.
 */
export const customChildCleaners: Partial<Record<string, TypeChildCleaner>> = {
  // TODO: ImageReference → remove the S3 object AND the document.
  // DECIDE: which one first? If garbageCollection crashes between the two, which leftover
  //         can the next sweep still find and finish off?
  // DECIDE: your S3 client lives in backend/src/externalResources/database/railway.
  //         Copy it into garbageCollection/, or move it into a package both can use?
};
