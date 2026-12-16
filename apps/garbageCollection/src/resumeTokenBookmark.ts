// Recipe-Sharing-Application/garbageCollection/src/resumeTokenBookmark.ts
//
// LEARN: every change stream event has an _id. That _id is the bookmark (the "resume token").
// Save it after you've handled an event. When garbageCollection restarts, pass it back as
// `resumeAfter` and MongoDB replays every event you missed while you were down, as long as
// the oplog hasn't thrown that event away yet. The oplog is fixed-size, and the oldest
// entries are dropped first once it fills up.

import type { Connection, mongo } from 'mongoose';

export interface TypeResumeTokenBookmarkStore {
  loadResumeToken(): Promise<mongo.ResumeToken | undefined>;
  saveResumeToken(resumeToken: mongo.ResumeToken): Promise<void>;
}

export function createResumeTokenBookmarkStore(connection: Connection): TypeResumeTokenBookmarkStore {
  // TODO: keep ONE document in a small collection, e.g. { _id: 'deleteEvents', resumeToken }
  // TODO: loadResumeToken() returns undefined when nothing has been saved yet (first ever start)
  // DECIDE: save on every event, or every N events? What does each choice cost after a restart?
  throw new Error('TODO: createResumeTokenBookmarkStore');
}
