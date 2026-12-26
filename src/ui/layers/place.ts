// آخر تحديث: 2026-12-25
// Where anything floating goes (the meaning of a word, a short message): ONE place computes it, so nothing floats over
// a bar or over what opened it. Bars say what they are with data-bar (top bar, tab bar, the top of a focus page, the
// sticky button of a step). The layers and their order are tokens (--z-…); docs/decisions/0008-layout-system.md.

const GAP = 12;                                                        // = var(--space-3): from a bar and from the tapped word

/** the room between the bars that are on screen now: under the lowest bar at the top, over the highest at the bottom */
export function roomBetweenBars(): { top: number; bottom: number } {
  const H = window.innerHeight;
  let top = 0, bottom = H;
  for (const bar of document.querySelectorAll("[data-bar]")) {
    const r = bar.getBoundingClientRect();
    if (!r.height || r.bottom <= 0 || r.top >= H) continue;
    if (r.top + r.height / 2 < H / 2) top = Math.max(top, r.bottom);
    else bottom = Math.min(bottom, r.top);
  }
  return { top, bottom };
}

/** a sheet at the bottom: right over the bars at the bottom (the sticky «كمّل», the tabs), as tall as the room allows */
export function sheetPlace(anchor: Element | null): Place & { anchor: Element | null } {
  const { top, bottom } = roomBetweenBars(), H = window.innerHeight;
  return { side: "bottom", offset: H - bottom, max: Math.min(H * 0.5, bottom - top - 2 * GAP), anchor };
}

/** the page makes room under itself for a sheet this tall, and brings the tapped word above it (nothing hides) */
export function makeRoomFor(sheetHeight: number, offset: number, anchor: Element | null): () => void {
  const body = document.body, before = body.style.paddingBlockEnd;
  body.style.paddingBlockEnd = `${sheetHeight + offset}px`;
  // the tapped word, and the rest of its expression when the page marked it (aria-pressed), possibly on the next line
  const lit = [anchor, ...document.querySelectorAll('[aria-pressed="true"]')].filter((e): e is Element => !!e);
  const bottom = Math.max(...lit.map(e => e.getBoundingClientRect().bottom)), line = window.innerHeight - offset - sheetHeight - GAP;
  if (lit.length && bottom > line) window.scrollBy({ top: bottom - line, behavior: "smooth" });
  return () => { body.style.paddingBlockEnd = before; };
}

export interface Place { side: "top" | "bottom"; offset: number; max: number }

/** a card for this tapped element: on the side with more room, between the bars, never reaching the element */
export function placeAwayFrom(anchor: Element | null): Place {
  const { top, bottom } = roomBetweenBars(), H = window.innerHeight;
  const r = anchor?.getBoundingClientRect() ?? { top: H, bottom: H };
  const above = r.top - top - 2 * GAP, below = bottom - r.bottom - 2 * GAP;
  return below >= above
    ? { side: "bottom", offset: H - bottom + GAP, max: Math.max(below, 96) }
    : { side: "top", offset: top + GAP, max: Math.max(above, 96) };
}

/** the inline style that puts it there */
export const placeStyle = (p: Place) => p.side === "top"
  ? { insetBlockStart: p.offset, maxBlockSize: p.max }
  : { insetBlockEnd: p.offset, maxBlockSize: p.max };
