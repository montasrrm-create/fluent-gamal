// Load a step type's View on demand (each View is its own chunk, see views.gen.ts).
import { useEffect, useState } from "preact/hooks";
import type { ComponentType } from "preact";
import { VIEWS } from "../views.gen";

export type AnyView = ComponentType<Record<string, unknown>>;

export function useView(type: string): AnyView | null {
  const [view, setView] = useState<AnyView | null>(null);
  useEffect(() => {
    let live = true;
    void VIEWS[type]?.().then(m => { if (live) setView(() => m.default as AnyView); });
    return () => { live = false; };
  }, [type]);
  return view;
}
