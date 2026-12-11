// One exercise item with the shared help row. Collects the item's answers and reports them when it settles
// (right, done, close, or given up). The View is keyed by the item so its state never leaks to the next one.
import { useState } from "preact/hooks";
import type { ItemResult } from "@schema/result";
import type { AnyKind } from "../_core/kind";
import type { AnyView } from "./useView";
import { HelpRow } from "./HelpRow";
import { isSettled } from "./outcome";

interface Props {
  kind: AnyKind;
  View: AnyView;
  item: unknown;
  itemKey: string;
  /** every answer, in order; the last call has settled = true */
  onResults: (key: string, results: ItemResult[], settled: boolean) => void;
}

export function ItemPlayer({ kind, View, item, itemKey, onResults }: Props) {
  const [results, setResults] = useState<ItemResult[]>([]);
  const add = (r: ItemResult) => {
    const next = [...results, r];
    setResults(next);
    onResults(itemKey, next, isSettled(next));
  };
  const settled = isSettled(results);
  return (
    <div data-src={__FILE__} data-item={itemKey}>
      <View key={itemKey} item={item} onResult={add} />
      <HelpRow kind={kind} item={item} settled={settled} onGiveUp={() => add({ verdict: "unknown", tries: results.length + 1 })} />
    </div>
  );
}
