// Plays one lesson step, whatever its type: content → the whole step; exercise → its items (SequencePlayer).
import { useMemo } from "preact/hooks";
import { KINDS } from "../kinds.gen";
import type { AnyKind } from "../_core/kind";
import type { ItemRecord } from "./saved";
import { SequencePlayer, type Play } from "./SequencePlayer";
import { useView } from "./useView";

export interface StepPlayerProps {
  type: string;
  data: unknown;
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

export function StepPlayer({ type, data, onItem, onDone }: StepPlayerProps) {
  const kind = kindOf(type), plays = useMemo(() => (kind ? playsOf(kind, data) : []), []);
  if (!kind) return null;
  return kind.role === "content" ? <ContentStep type={type} data={data} onDone={onDone} />
    : <SequencePlayer plays={plays} onItem={(p, r) => onItem(p.key, r)} onDone={onDone} />;
}
