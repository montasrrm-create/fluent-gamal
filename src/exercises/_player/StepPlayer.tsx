// Plays one lesson step, whatever its type: content → the whole step; exercise → its items one after another,
// «كمّل» once the current item is settled, «تخطّى» before that (the item goes to «سبتها لبعدين»).
// Used by the lesson page; practice and review play items from many steps with ItemPlayer directly.
import { useState } from "preact/hooks";
import type { ItemResult } from "@schema/result";
import { Button } from "@ui/Button/Button";
import { KINDS } from "../kinds.gen";
import type { AnyKind } from "../_core/kind";
import { ItemPlayer } from "./ItemPlayer";
import { useView } from "./useView";
import css from "./StepPlayer.module.css";

export interface StepPlayerProps {
  type: string;
  data: unknown;
  onItem: (key: string, results: ItemResult[]) => void;
  onDone: () => void;
}

export function StepPlayer({ type, data, onItem, onDone }: StepPlayerProps) {
  const kind = (KINDS as Record<string, AnyKind>)[type];
  const View = useView(type);
  const [index, setIndex] = useState(0);
  const [settled, setSettled] = useState(false);
  if (!kind || !View) return null;
  if (kind.role === "content") return <View data={data} onDone={onDone} />;

  const items = kind.items?.(data) ?? [];
  const item = items[index];
  if (item === undefined) return null;
  const key = kind.itemKey?.(item, index) ?? String(index);
  const next = (skipped: boolean) => {
    if (skipped) onItem(key, [{ verdict: "skipped", tries: 1 }]);
    if (index + 1 >= items.length) { onDone(); return; }
    setIndex(index + 1);
    setSettled(false);
  };
  return (
    <div data-src={__FILE__} class={css.step}>
      <p class={css.count}><bdi>{index + 1}</bdi> من <bdi>{items.length}</bdi></p>
      <ItemPlayer key={key} kind={kind} View={View} item={item} itemKey={key}
        onResults={(k, r, s) => { if (s) { onItem(k, r); setSettled(true); } }} />
      <Button variant={settled ? "primary" : "ghost"} block icon="chevron-left" onClick={() => next(!settled)}>
        {settled ? "كمّل" : "تخطّى، سيبه لبعدين"}
      </Button>
    </div>
  );
}
