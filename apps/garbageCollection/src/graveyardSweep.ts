// Recipe-Sharing-Application/garbageCollection/src/graveyardSweep.ts
//
// Reads every graveyard, cleans up each dead owner's children, then deletes the tombstone.
// Must be safe to run again after a crash at ANY point.

import type { Connection } from 'mongoose';
import type { TypeGraveyardRegistry, TypeOwnerRule } from '@internal/graveyard';
import { getGraveyardModelForOwner, type RecordTombstone } from './graveyardModels';
import { customChildCleaners, defaultChildCleaner } from './childCleaners';

export interface TypeGraveyardSweepReport {
  processedTombstoneCount: number;
  failedTombstones: Array<{ ownerModelName: string; tombstoneId: string; error: unknown }>;
}

/** One pass over every graveyard. */
export async function sweepAllGraveyards(
  connection: Connection,
  graveyardRegistry: TypeGraveyardRegistry,
): Promise<TypeGraveyardSweepReport> {
  // TODO: create an empty report
  // TODO: for each owner rule in graveyardRegistry.ownerRules → await sweepSingleGraveyard(...)
  // DECIDE: one graveyard after another, or all in parallel? What does parallel do to your DB?
  throw new Error('TODO: sweepAllGraveyards');
}

async function sweepSingleGraveyard(
  connection: Connection,
  graveyardRegistry: TypeGraveyardRegistry,
  ownerRule: TypeOwnerRule,
  sweepReport: TypeGraveyardSweepReport,
): Promise<void> {
  // TODO: get this owner's graveyard with getGraveyardModelForOwner
  // TODO: walk its tombstones with a cursor, rather than loading them all into memory
  // TODO: for each one → try processSingleTombstone(...); on error, record it in
  //       sweepReport.failedTombstones and KEEP GOING
  //       (one bad tombstone, say an S3 error, shouldn't stop the whole sweep)
  throw new Error('TODO: sweepSingleGraveyard');
}

async function processSingleTombstone(
  connection: Connection,
  graveyardRegistry: TypeGraveyardRegistry,
  ownerRule: TypeOwnerRule,
  tombstone: RecordTombstone,
): Promise<void> {
  // GUARD: confirm the owner document really is gone. If it still exists, what does that
  //        mean? Should you remove the tombstone without cleaning anything?
  // TODO: find every link rule whose ownerModelName === ownerRule.modelName
  // TODO: for each one →
  //       (customChildCleaners[linkRule.childModelName] ?? defaultChildCleaner)(connection, linkRule, tombstone._id)
  // TODO: delete the tombstone, LAST, and only once every cleaner has succeeded
  //
  // OPEN: late writes. A child created AFTER this sweep (say, an upload that was still in
  //       flight when the user deleted their account) has no tombstone left to catch it.
  //       A grace period? Your reconciliation scan? This one is still your call.
  throw new Error('TODO: processSingleTombstone');
}
