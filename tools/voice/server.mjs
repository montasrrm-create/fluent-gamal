// Talks to the site's /api/recordings. Who we are: on GitHub, the short-lived token GitHub signs for this workflow
// (nothing secret is stored there); on the owner's computer, the admin key read from the file named in ADMIN_KEY_FILE.
import { readFileSync } from "node:fs";

const { ACTIONS_ID_TOKEN_REQUEST_URL: ASK, ACTIONS_ID_TOKEN_REQUEST_TOKEN: MAY_ASK, ADMIN_KEY_FILE } = process.env;
const FRESH_MS = 4 * 60_000, TRIES = 4;
const keyIn = file => readFileSync(file, "utf8").split(/\r?\n/).map(l => l.trim()).find(l => /^[\w-]{40,}$/.test(l)) ?? "";
let token = "", until = 0;

async function whoWeAre() {
  if (ADMIN_KEY_FILE) return { "x-admin-key": keyIn(ADMIN_KEY_FILE) };
  if (!ASK) throw new Error("Run by GitHub (id-token: write), or set ADMIN_KEY_FILE");
  if (Date.now() > until) {
    const r = await fetch(`${ASK}&audience=fluentvibes`, { headers: { authorization: `Bearer ${MAY_ASK}` } });
    token = (await r.json()).value; until = Date.now() + FRESH_MS;
  }
  return { authorization: `Bearer ${token}` };
}

export function site(host) {
  async function call(path, options = {}) {
    for (let n = 1; ; n++) {
      const r = await fetch(host + "/api" + path, { ...options, headers: { ...options.headers, ...await whoWeAre() } }).catch(e => ({ ok: false, status: 0, text: async () => e.message }));
      if (r.ok) return r.json();
      const why = `${options.method ?? "GET"} ${path.split("?")[0]} → ${r.status} ${(await r.text()).slice(0, 120)}`;
      if (n === TRIES || (r.status >= 400 && r.status < 500 && r.status !== 429)) throw new Error(why);
      await new Promise(done => setTimeout(done, 1000 * 2 ** n));
    }
  }
  return {
    items: async () => (await call("/content/catalog")).items,
    texts: async id => (await call(`/recordings/texts/${id}`)).texts,
    missing: async (clips, own) => (await call("/recordings/missing", { method: "POST", body: JSON.stringify({ clips, own }) })).missing,
    save: (text, mp3) => call(`/recordings/clip?text=${encodeURIComponent(text)}`, { method: "PUT", body: mp3, headers: { "content-type": "audio/mpeg" } }),
  };
}
