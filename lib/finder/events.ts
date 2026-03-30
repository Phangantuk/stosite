import { FinderEventType, type Prisma } from "@prisma/client";

import { getPrismaClient } from "../server/prisma";

interface TrackFinderEventInput {
  sessionKey: string;
  eventType: FinderEventType;
  answersJson?: Prisma.InputJsonValue;
  resultsJson?: Prisma.InputJsonValue;
}

export async function trackFinderEvent(input: TrackFinderEventInput): Promise<void> {
  if (!process.env.DATABASE_URL) {
    return;
  }

  try {
    const prisma = getPrismaClient();

    await prisma.finderEvent.create({
      data: {
        session_key: input.sessionKey,
        event_type: input.eventType,
        answers_json: input.answersJson,
        results_json: input.resultsJson,
      },
    });
  } catch {
    // Finder events are best-effort and should never block recommendation rendering.
  }
}

export const FINDER_EVENT_TYPES = {
  started: FinderEventType.SESSION_STARTED,
  submitted: FinderEventType.QUESTION_ANSWERED,
  viewed: FinderEventType.RESULTS_VIEWED,
} as const;
