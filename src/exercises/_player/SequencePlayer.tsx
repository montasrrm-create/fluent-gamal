// Plays exercise items one after another, from one step or many: «كمّل» once the current one is settled, «تخطّى»
// before that (it goes to «سبتها لبعدين»). A lesson step and a practice round are both a sequence.
import { useState } from "react";
import type { ItemResult } from "@schema/result";
import { Button } from "@ui/Button/Button";
import type { AnyKind } from "../_core/kind";
import { ItemPlayer } from "./ItemPlayer";
import { itemRecord, type ItemRecord } from "./saved";
import { useView } from "./useView";
import css from "./StepPlayer.module.css";

/** one item to play; `key` = its key inside its own step */
export interface Play { kind: AnyKind; item: unknown; key: string }

interface Props<P extends Play> {
  plays: P[];
  /** the item to open first (a round left in the middle) */
  startAt?: number | undefined;
  onItem: (play: P, record: ItemRecord) => void;
  /** called when another item comes on screen */
  onMove?: ((index: number) => void) | undefined;
  onDone: () => void;
}

function OnePlay({ play, onSettled, onNext }: { play: Play; onSettled: (r: ItemResult[]) => void; onNext: (skipped: boolean) => void }) {
  const View = useView(play.kind.type);
  const [settled, setSettled] = useState(false);
  if (!View) return null;
  return (
    <>
      <ItemPlayer kind={play.kind} View={View} item={play.item} itemKey={play.key}
        onResults={(_key, r, s) => { if (s) { onSettled(r); setSettled(true); } }} onSkip={() => onNext(true)} />
      {settled && <div className={css.next} data-bar><Button variant="primary" block icon="chevron-left" onClick={() => onNext(false)}>كمّل</Button></div>}
    </>
  );
}

export function SequencePlayer<P extends Play>({ plays, onItem, onMove, onDone, startAt = 0 }: Props<P>) {
  const [index, setIndex] = useState(startAt);
  const play = plays[index];
  if (!play) return null;
  const report = (results: ItemResult[]) => {
    const r = itemRecord(play.kind, play.item, play.key, results);
    if (r) onItem(play, r);
  };
  const next = (skipped: boolean) => {
    if (skipped) report([{ verdict: "skipped", tries: 1 }]);
    if (index + 1 >= plays.length) { onDone(); return; }
    setIndex(index + 1);
    onMove?.(index + 1);
  };
  return (
    <div data-src={__FILE__} className={css.step}>
      {plays.length > 1 && <p className={css.count}><bdi>{index + 1}</bdi> من <bdi>{plays.length}</bdi></p>}
      <OnePlay key={index} play={play} onSettled={report} onNext={next} />
    </div>
  );
}
