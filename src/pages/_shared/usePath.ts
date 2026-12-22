// The catalog and the learner's place in it. `null` until the catalog arrives; redrawn when progress or plan changes.
import { useEffect } from "react";
import { HREF } from "@services/path/links";
import { inferProfile, profileOf } from "@services/progress/profile";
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
  // the account copy can arrive after the page opened, with lessons but no interests
  useEffect(() => { if (catalog) app.progress.update(s => inferProfile(s, catalog.lessons, Date.now())); }, [catalog, state.done]);
  return catalog ? { state, catalog, plan } : null;
}

/** a page made of the learner's topics, and none are saved: go and choose (never silently show everything) */
export function useNeedsInterests(path: PathInput | null): boolean {
  if (!path?.catalog.tracks.length || profileOf(path.state).interests.length) return false;
  location.replace(profileOf(path.state).onboarded ? HREF.interests : HREF.start);
  return true;
}

/** the page is open and drawn: a calm moment */
export function useCelebrateOnOpen(ready: boolean): void {
  const app = useApp();
  useEffect(() => { if (ready) app.celebrate(); }, [ready]);
}
