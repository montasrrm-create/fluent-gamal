// Composition root: the ONE place that knows which database, AI provider and push service are used, and wires every module.
import type { Ai } from "./core/ai/ai.ts";
import { d1Database } from "./core/db/d1.ts";
import type { Database } from "./core/db/database.ts";
import type { Env } from "./core/env.ts";
import { contentRepository, curationService, libraryService, publishingService, readingService } from "./modules/content/index.ts";
import { errorlogRepository, errorlogService } from "./modules/errorlog/index.ts";
import { feedbackService } from "./modules/feedback/index.ts";
import { generatedRepository, generatedService } from "./modules/generated/index.ts";
import { firebaseVerifier, identityRepository, identityService, type VerifyToken } from "./modules/identity/index.ts";
import { fcmSender, notificationsRepository, notificationsService, type SendPush } from "./modules/notifications/index.ts";
import { progressRepository, progressService } from "./modules/progress/index.ts";
import { sttService, ttsService, voiceOf } from "./modules/speech/index.ts";
import { subscriptionsRepository, subscriptionsService } from "./modules/subscriptions/index.ts";
import { tracksRepository, tracksService } from "./modules/tracks/index.ts";

export const FIREBASE_PROJECT_ID = "gamalwebsite";          // public, used only for sign-in
/** what a test (or another host) may replace */
export interface Overrides { db?: Database; verifyToken?: VerifyToken; sendPush?: SendPush }

/** stands in when no database is bound: whoever needs it fails with a clear message, the rest keeps working */
const noDatabase = (): Database => {
  const fail = () => Promise.reject(new Error("Database not configured"));
  return { first: fail, all: fail, run: fail, batch: fail };
};

export function createServices(env: Env, over: Overrides = {}) {
  const connected = over.db ?? (env.DB ? d1Database(env.DB) : null), db = connected ?? noDatabase();
  const run: Ai["run"] = env.AI ? (model, input) => (env.AI as NonNullable<Env["AI"]>).run(model, input) : null;
  const ai: Ai = { enabled: env.AI_FEATURES === "on", run };
  const sendPush = over.sendPush ?? (env.FCM_SERVICE_ACCOUNT ? fcmSender(env.FCM_SERVICE_ACCOUNT) : null);
  const content = contentRepository(db), tracks = tracksService(tracksRepository(db));
  const subscriptions = subscriptionsService(subscriptionsRepository(db));
  const generated = generatedService(connected ? generatedRepository(db) : null);
  return {
    hasDatabase: !!connected, tracks, subscriptions,
    identity: identityService(identityRepository(db), over.verifyToken ?? firebaseVerifier(FIREBASE_PROJECT_ID)),
    progress: progressService(progressRepository(db)),
    reading: readingService(content, tracks, subscriptions),
    library: libraryService(content, tracks),
    publishing: publishingService(content, tracks),
    curation: curationService(content, tracks),
    notifications: notificationsService(notificationsRepository(db), sendPush),
    errorlog: errorlogService(connected ? errorlogRepository(db) : null),
    tts: ttsService({ run, bucket: env.TTS_BUCKET ?? null, store: generated, voice: voiceOf(env.TTS_VOICE) }),
    stt: sttService(ai),
    feedback: feedbackService(ai, generated, env.CHECK_MODEL),
  };
}
export type Services = ReturnType<typeof createServices>;
