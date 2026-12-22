// How far to the next rank, and how many points are left.
import { ProgressBar } from "../ProgressBar/ProgressBar";
import css from "./RankBar.module.css";

export function RankBar({ xp, from, next }: { xp: number; from: number; next: number | null }) {
  return (
    <span data-src={__FILE__} className={css.rank}>
      <ProgressBar value={next ? (xp - from) / (next - from) : 1} label="تقدّمك للرتبة الجاية" />
      <span className={css.hint}>{next ? <>فاضل <bdi>{next - xp}</bdi> نقطة للرتبة الجاية</> : "أعلى رتبة"}</span>
    </span>
  );
}
