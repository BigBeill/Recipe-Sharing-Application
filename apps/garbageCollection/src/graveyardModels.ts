// Recipe-Sharing-Application/garbageCollection/src/graveyardModels.ts
//
// Only garbageCollection creates graveyard models, so backend never has one it could
// write tombstones to by accident.

import type { Connection, Model, Types } from 'mongoose';
import type { TypeOwnerRule } from '@internal/graveyard';

/** A tombstone holds nothing but the dead owner's _id. */
export interface RecordTombstone {
  _id: Types.ObjectId;
}

/**
 * One graveyard collection per owner model, e.g. 'UserGraveyard'.
 *
 * LEARN: you chose to reuse the owner's _id as the tombstone's _id. That means inserting
 * the same tombstone twice fails with MongoDB's duplicate-key error (code 11000).
 * Treat that error as "already buried", not as a failure.
 */
export function getGraveyardModelForOwner(
  connection: Connection,
  ownerRule: TypeOwnerRule,
): Model<RecordTombstone> {
  // TODO: if `${ownerRule.modelName}Graveyard` is already compiled on this connection,
  //       reuse it (look at connection.models)
  // TODO: otherwise compile it, with a schema that holds only _id
  // DECIDE: what collection name should it get? Leave it to Mongoose's pluralizing, or set
  //         it explicitly so you know exactly where to look in Compass?
  throw new Error('TODO: getGraveyardModelForOwner');
}
