// Plays one lesson step, whatever its type: content → the whole step; exercise → its items (SequencePlayer).
import { useMemo } from "react";
import { KINDS } from "../kinds.gen";
import { useCapabilities } from "../_core/capabilities";
import type { AnyKind } from "../_core/kind";
import type { ItemRecord } from "./saved";
import { SequencePlayer, type Play } from "./SequencePlayer";
import { useView } from "./useView";

export interface StepPlayerProps {
  type: string;
  data: unknown;
  /** a name for its place, so leaving in the middle continues at the same question; omit = always from the first */
  place?: string | undefined;
  /** one finished item: how it ended and what review must ask again */
  onItem: (key: string, record: ItemRecord) => void;
  onDone: () => void;
}

export const kindOf = (type: string): AnyKind | undefined => (KINDS as Record<string, AnyKind>)[type];

/** a step's items, ready to play */
export const playsOf = (kind: AnyKind, data: unknown): Play[] =>
  (kind.items?.(data) ?? []).map((item, i) => ({ kind, item, key: kind.itemKey?.(item, i) ?? String(i) }));

function ContentStep({ type, data, onDone }: { type: string; data: unknown; onDone: () => void }) {
  const View = useView(type);
  return View && <View data={data} onDone={onDone} />;
}

export function StepPlayer({ type, data, place, onItem, onDone }: StepPlayerProps) {
  const kind = kindOf(type), plays = useMemo(() => (kind ? playsOf(kind, data) : []), []);
  const { rounds } = useCapabilities();
  const startAt = useMemo(() => { const at = place ? rounds.read(place) : 0; return typeof at === "number" && at < plays.length ? at : 0; }, []);
  if (!kind) return null;
  const keep = (at: number | null) => { if (place) rounds.save(place, at); };
  const answered = (p: Play, r: ItemRecord) => { keep(Math.min(plays.indexOf(p) + 1, plays.length - 1)); onItem(p.key, r); };
  return kind.role === "content" ? <ContentStep type={type} data={data} onDone={onDone} />
    : <SequencePlayer plays={plays} startAt={startAt} onItem={answered} onDone={() => { keep(null); onDone(); }} />;
}
