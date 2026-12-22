// The catalog and the learner's place in it. `null` until the catalog arrives; redrawn when progress or plan changes.
import { useEffect } from "preact/hooks";
import { inferProfile } from "@services/progress/profile";
import type { PathInput } from "@services/path/path";
import { useLoaded, useStore } from "@ui/hooks/useStore";
import { useApp, type App } from "./app";

/** the catalog, with the profile of someone who practised before the welcome screen existed filled in */
async function loadCatalog({ content, progress }: App) {
  const catalog = await content.catalog();
  progress.update(s => inferProfile(s, catalog.lessons, Date.now()));
  return catalog;
}

export function usePath(): PathInput | null {
  const app = useApp();
  const catalog = useLoaded(() => loadCatalog(app), 0);
  const state = useStore(app.progress, p => p.get()), plan = useStore(app.plan, p => p.get());
  return catalog ? { state, catalog, plan } : null;
}

/** the page is open and drawn: a calm moment */
export function useCelebrateOnOpen(ready: boolean): void {
  const app = useApp();
  useEffect(() => { if (ready) app.celebrate(); }, [ready]);
}
