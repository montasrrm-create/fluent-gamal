// Firebase Auth on our own domain: Google's sign-in window must show our site, not gamalwebsite.firebaseapp.com. The client's
// authDomain is the site itself (src/services/auth/config.ts), so the sign-in helper pages (/__/auth/handler, /__/auth/iframe, …)
// are forwarded to Firebase's hosting of the project. The OAuth client lists https://<site>/__/auth/handler as a redirect URI.
// Both hosts use this: functions/_middleware.js on Cloudflare, platform/node/server.ts on Node.
const FIREBASE_HOST = "gamalwebsite.firebaseapp.com";

export const isFirebaseHelper = (pathname: string): boolean => pathname.startsWith("/__/auth/") || pathname.startsWith("/__/firebase/");

export async function forwardToFirebase(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const forwarded = new Request(new URL(url.pathname + url.search, "https://" + FIREBASE_HOST), request);
  forwarded.headers.set("host", FIREBASE_HOST);
  const res = await fetch(forwarded, { redirect: "manual" });
  return new Response(res.body, res);
}
