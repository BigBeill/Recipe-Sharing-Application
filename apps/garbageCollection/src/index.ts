// Recipe-Sharing-Application/garbageCollection/src/index.ts
//
// Entry point for the garbageCollection service.
// LEARN: this is a long-running process, because the change stream needs a live connection.
// That's why it can't be a Railway cron service (those start, do one job, and exit).

import { getGraveyardRegistry } from '@internal/graveyard';
// TODO: import every *.schema.ts file so the registry fills up.
// DECIDE: backend exposes ONE models file through the "exports" field of its package.json,
//         or the schemas move into their own package? Either way, check what each
//         *.schema.ts imports: whatever a schema imports, garbageCollection loads too.
// LEARN: a schema file that isn't imported here never runs its useGraveyard/linkGraveyard
//        call in THIS process, so garbageCollection never hears about that model.
import { startDeleteEventListener } from './deleteEventListener';
import { createResumeTokenBookmarkStore } from './resumeTokenBookmark';
import { sweepAllGraveyards } from './graveyardSweep';

async function startGarbageCollection(): Promise<void> {
  // TODO: connect to MongoDB using the connection string from your Railway variables
  // DECIDE: reuse backend's setup in src/externalResources/database/mongoose,
  //         or write a small one here?
  // TODO: const graveyardRegistry = getGraveyardRegistry(); then log what got registered,
  //       so at startup you can see exactly which owners and links garbageCollection knows about
  // TODO: start the listener WITHOUT awaiting it forever before the sweep starts
  // TODO: run sweepAllGraveyards on a timer
  //
  // DECIDE: setInterval doesn't wait for an async sweep to finish. What happens if one sweep
  //         takes longer than the interval? How will you stop two sweeps from overlapping?
}

startGarbageCollection().catch((error: unknown) => {
  // TODO: there's no request to report errors to, so where do they go so that you find out?
  // DECIDE: exit with a non-zero code so Railway restarts the service?
});
