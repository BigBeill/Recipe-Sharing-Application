// Recipe-Sharing-Application/garbageCollection/src/deleteEventListener.ts
//
// Watches the database for deletes in owner collections and writes a tombstone for each.
// It does NOT clean anything up. That's the sweep's job, so keep this handler tiny.
//
// LEARN (replica set): change streams read MongoDB's oplog, which only exists when the
// server runs as a replica set (even a single-server one). On a standalone server, opening
// the stream fails straight away. That makes this file the quickest way to find out which
// one you have: run it and read the error.

import type { Connection, mongo } from 'mongoose';
import type { TypeGraveyardRegistry } from '@internal/graveyard';
import { getGraveyardModelForOwner } from './graveyardModels';
import type { TypeResumeTokenBookmarkStore } from './resumeTokenBookmark';

export interface TypeDeleteEventListenerDependencies {
  connection: Connection;
  graveyardRegistry: TypeGraveyardRegistry;
  resumeTokenBookmarkStore: TypeResumeTokenBookmarkStore;
}

export async function startDeleteEventListener(
  dependencies: TypeDeleteEventListenerDependencies,
): Promise<void> {
  // TODO: collect the collection name of every owner rule in dependencies.graveyardRegistry.ownerRules
  // TODO: build a pipeline that only lets through DELETE events from those collections
  //       (hint: a single $match stage on operationType and ns.coll)
  // TODO: open ONE stream on the whole database with that pipeline,
  //       passing resumeAfter: await dependencies.resumeTokenBookmarkStore.loadResumeToken()
  // TODO: for each event → await handleDeleteEvent(dependencies, deleteEvent)
  //
  // DECIDE: resuming fails if the bookmark has already fallen off the oplog (garbageCollection
  //         was down too long). What then? Start fresh from "now" and log it loudly?
  //         Whatever was missed in between is what your reconciliation scan is for.
  throw new Error('TODO: startDeleteEventListener');
}

async function handleDeleteEvent(
  dependencies: TypeDeleteEventListenerDependencies,
  deleteEvent: mongo.ChangeStreamDeleteDocument,
): Promise<void> {
  // TODO: look up the owner rule for deleteEvent.ns.coll
  // TODO: insert a tombstone whose _id is deleteEvent.documentKey._id, using getGraveyardModelForOwner
  //       (duplicate-key error 11000 = already buried → treat as success)
  // TODO: save deleteEvent._id as the resume token
  //
  // DECIDE: which goes first, the tombstone insert or the resume token save?
  //         Walk through a crash BETWEEN the two, for each order.
  //         Which order loses a delete forever, and which one just replays it?
  //         (Hint: what does a replayed insert do, given your _id choice?)
  throw new Error('TODO: handleDeleteEvent');
}
