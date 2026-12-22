// Cloudflare Pages entry for the Firebase sign-in helper pages (why and how: server/platform/firebaseProxy.ts).
// Everything else passes straight through.
import { forwardToFirebase, isFirebaseHelper } from "../server/platform/firebaseProxy.ts";

export async function onRequest(ctx) {
  return isFirebaseHelper(new URL(ctx.request.url).pathname) ? forwardToFirebase(ctx.request) : ctx.next();
}
