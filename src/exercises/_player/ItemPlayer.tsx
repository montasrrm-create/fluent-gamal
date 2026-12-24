// One exercise item with the shared help row. Collects the item's answers and reports them when it settles
// (right, done, close, wrong with no second try, or given up), then shows «ليه؟». Answers after that are practice only.
// The View is keyed by the item so its state never leaks to the next one.
import { useState } from "react";
import type { ItemResult } from "@schema/result";
import { Why } from "@ui/Why/Why";
import type { AnyKind } from "../_core/kind";
import type { AnyView } from "./useView";
import { HelpRow } from "./HelpRow";
import { isSettled } from "./outcome";
import css from "./ItemPlayer.module.css";

interface Props {
  kind: AnyKind;
  View: AnyView;
  item: unknown;
  itemKey: string;
  /** every answer, in order; the last call has settled = true */
  onResults: (key: string, results: ItemResult[], settled: boolean) => void;
  /** puts «تخطّى» in the help row while the item is open */
  onSkip?: (() => void) | undefined;
}

export function ItemPlayer({ kind, View, item, itemKey, onResults, onSkip }: Props) {
  const [results, setResults] = useState<ItemResult[]>([]);
  const add = (r: ItemResult) => {
    if (isSettled(results)) return;
    const next = [...results, r];
    setResults(next);
    onResults(itemKey, next, isSettled(next));
  };
  const settled = isSettled(results), revealed = results.at(-1)?.verdict === "unknown";
  return (
    <div data-src={__FILE__} className={css.item} data-item={itemKey}>
      <View key={itemKey} item={item} onResult={add} revealed={revealed} />
      <HelpRow kind={kind} item={item} settled={settled} onSkip={onSkip} onGiveUp={() => add({ verdict: "unknown", tries: results.length + 1 })} />
      {settled && <Why html={kind.why?.(item, results.flatMap(r => r.missed ?? []))} />}
    </div>
  );
}
