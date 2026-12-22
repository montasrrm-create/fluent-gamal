// Load a step type's View on demand (each View is its own chunk, see views.gen.ts). A loaded one is drawn at once,
// so moving to the next item of the same type never flashes.
import { useEffect, useState } from "preact/hooks";
import type { ComponentType } from "preact";
import { VIEWS } from "../views.gen";

export type AnyView = ComponentType<Record<string, unknown>>;
const loaded = new Map<string, AnyView>();

export function useView(type: string): AnyView | null {
  const [, redraw] = useState(0);
  useEffect(() => {
    if (loaded.has(type)) return;
    let live = true;
    void VIEWS[type]?.().then(m => {
      loaded.set(type, m.default as AnyView);
      if (live) redraw(n => n + 1);
    });
    return () => { live = false; };
  }, [type]);
  return loaded.get(type) ?? null;
}
