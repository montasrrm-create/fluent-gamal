// Firebase Auth on our own domain (Gamal, 2026-12-10): Google's sign-in window used to say
// "continue to gamalwebsite.firebaseapp.com". The client's authDomain is now the site itself (src/services/auth/config.ts), so the
// sign-in helper pages (/__/auth/handler, /__/auth/iframe, …) are served from here by forwarding them to Firebase's
// own hosting of the project. The OAuth client lists https://<site>/__/auth/handler as an authorized redirect URI.
// Everything else passes straight through.
const FIREBASE_HOST = "gamalwebsite.firebaseapp.com";

export async function onRequest(ctx) {
  const url = new URL(ctx.request.url);
  if (!url.pathname.startsWith("/__/auth/") && !url.pathname.startsWith("/__/firebase/")) return ctx.next();
  const target = new URL(url.pathname + url.search, "https://" + FIREBASE_HOST);
  const req = new Request(target, ctx.request);
  req.headers.set("host", FIREBASE_HOST);
  const res = await fetch(req, { redirect: "manual" });
  return new Response(res.body, res);
}
