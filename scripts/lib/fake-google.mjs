// Preloaded into a test host process (node --import): Google's sign-in keys and Firebase's helper pages are faked,
// so the real entry point runs unchanged with no network. FAKE_JWK = the public key the test signs tokens with.
const real = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = input instanceof Request ? input.url : String(input);
  if (url.includes("googleapis.com/service_accounts")) return Response.json({ keys: [JSON.parse(process.env.FAKE_JWK)] });
  if (url.startsWith("https://gamalwebsite.firebaseapp.com/")) return new Response("helper:" + new URL(url).pathname + new URL(url).search, { headers: { "x-from": "firebase" } });
  const host = new URL(url).hostname;
  if (host !== "127.0.0.1" && host !== "localhost") throw new Error("unexpected network call: " + url);
  return real(input, init);
};
