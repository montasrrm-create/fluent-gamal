// Composition root: the ONE place that knows which database, AI provider and push service are used, and wires every module.
import type { AiProvider } from "./core/ai/ports.ts";
import { aiProvider } from "./core/ai/providers.ts";
import { d1Database } from "./core/db/d1.ts";
import type { Database } from "./core/db/database.ts";
import type { Env } from "./core/env.ts";
import { contentRepository, curationService, libraryService, publishingService, readingService } from "./modules/content/index.ts";
import { errorlogRepository, errorlogService } from "./modules/errorlog/index.ts";
import { feedbackService } from "./modules/feedback/index.ts";
import { generatedRepository, generatedService } from "./modules/generated/index.ts";
import { firebaseVerifier, githubJobVerifier, identityRepository, identityService, type VerifyJob, type VerifyToken } from "./modules/identity/index.ts";
import { fcmSender, notificationsRepository, notificationsService, type SendPush } from "./modules/notifications/index.ts";
import { progressRepository, progressService } from "./modules/progress/index.ts";
import { repeatsRepository, repeatsService } from "./modules/repeats/index.ts";
import { recordingsService, sttService, ttsService } from "./modules/speech/index.ts";
import { subscriptionsRepository, subscriptionsService } from "./modules/subscriptions/index.ts";
import { tracksRepository, tracksService } from "./modules/tracks/index.ts";

export { openDatabase, type DatabaseHandle } from "./core/db/connect.ts";
export const FIREBASE_PROJECT_ID = "gamalwebsite";          // public, used only for sign-in
/** the nightly job that records lesson voices; the audience is a name both sides agree on, not a secret */
const VOICE_JOB = { repository: "montasrrm-create/fluent-gamal", workflow: "voice.yml", branch: "main", audience: "fluentvibes" };
/** what a test (or another host) may replace */
export interface Overrides { db?: Database; verifyToken?: VerifyToken; verifyJob?: VerifyJob; sendPush?: SendPush; ai?: AiProvider }

/** stands in when no database is bound: whoever needs it fails with a clear message, the rest keeps working */
const noDatabase = (): Database => {
  const fail = () => Promise.reject(new Error("Database not configured"));
  return { first: fail, all: fail, run: fail, batch: fail, isMissingTable: () => false };
};

const identityOf = (db: Database, over: Overrides) => identityService(identityRepository(db), over.verifyToken ?? firebaseVerifier(FIREBASE_PROJECT_ID), over.verifyJob ?? githubJobVerifier(VOICE_JOB));

export function createServices(env: Env, over: Overrides = {}) {
  const connected = over.db ?? (env.DB ? d1Database(env.DB) : null), db = connected ?? noDatabase();
  const ai = over.ai ?? aiProvider(env), aiOn = env.AI_FEATURES === "on";
  const sendPush = over.sendPush ?? (env.FCM_SERVICE_ACCOUNT ? fcmSender(env.FCM_SERVICE_ACCOUNT) : null);
  const content = contentRepository(db), tracks = tracksService(tracksRepository(db));
  const subscriptions = subscriptionsService(subscriptionsRepository(db));
  const generated = generatedService(connected ? generatedRepository(db) : null);
  const reading = readingService(content, tracks, subscriptions), voice = ai.tts.voiceOf(env.TTS_VOICE);
  return {
    hasDatabase: !!connected, tracks, subscriptions,
    repeats: repeatsService(repeatsRepository(db)),
    identity: identityOf(db, over),
    progress: progressService(progressRepository(db)),
    reading,
    library: libraryService(content, tracks),
    publishing: publishingService(content, tracks),
    curation: curationService(content, tracks),
    notifications: notificationsService(notificationsRepository(db), sendPush),
    errorlog: errorlogService(connected ? errorlogRepository(db) : null),
    tts: ttsService({ speech: ai.tts, bucket: env.TTS_BUCKET ?? null, store: generated, voice }),
    recordings: recordingsService({ store: generated, item: reading.published, other: { model: ai.tts.model, voice } }),
    stt: sttService(aiOn, ai.stt),
    feedback: feedbackService(aiOn, ai.text, generated),
  };
}
export type Services = ReturnType<typeof createServices>;
