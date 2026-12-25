// One article: what it is about, the text where every word can be tapped, and «خلصت المقالة» with what to read next.
import { useState } from "react";
import type { Article } from "@exercises/_article/article";
import { Reader } from "@exercises/passage/Reader";
import type { ArticleCard } from "@schema/catalog";
import { HREF } from "@services/path/links";
import { Badge } from "@ui/Badge/Badge";
import { Button } from "@ui/Button/Button";
import { LinkButton } from "@ui/Button/LinkButton";
import { EndCard } from "@ui/EndCard/EndCard";
import { FocusPage } from "@ui/FocusPage/FocusPage";
import { Mixed, TextBlock } from "@ui/Mixed/Mixed";
import { countedNoun } from "@ui/text/count";
import css from "./ArticleReader.module.css";

export interface ArticleEnd { points: number; next: ArticleCard | null }
interface Props { article: Article; onFinish: () => ArticleEnd; onClose: () => void }

function End({ end, onAgain }: { end: ArticleEnd; onAgain: () => void }) {
  return (
    <EndCard icon="book-open" title="خلصت المقالة" points={end.points}
      lines={[end.next ? `اللي بعدها: ${end.next.title}` : "ارجع لها كل كام يوم: التعبيرات بتثبت لما تشوفها تاني."]}>
      {end.next && <LinkButton href={HREF.article(end.next.id)} variant="primary" block icon="book-open">اقرا اللي بعدها</LinkButton>}
      <Button block icon="rotate-ccw" onClick={onAgain}>اقراها تاني</Button>
      <LinkButton href={HREF.read} block icon="layers">كل المقالات</LinkButton>
    </EndCard>
  );
}

export function ArticleReader({ article: a, onFinish, onClose }: Props) {
  const [end, setEnd] = useState<ArticleEnd | null>(null);
  const finish = () => { setEnd(onFinish()); window.scrollTo(0, 0); };
  return (
    <FocusPage closeLabel="اخرج من المقالة" onClose={onClose} top={<b>قراءة</b>}>
      {end ? <End end={end} onAgain={() => setEnd(null)} /> : (
        <div data-src={__FILE__} className={css.page}>
          <header className={css.head}>
            <h1 className={css.title}><Mixed text={a.ar} /></h1>
            <p className={css.meta}><Badge>{a.lvl}</Badge><span>{countedNoun(a.min, "دقيقة", "دقايق")}</span></p>
            <TextBlock text={a.intro} className={css.intro} />
          </header>
          <Reader data={a} what="المقالة" plain />
          <Button variant="primary" block icon="circle-check" onClick={finish}>خلصت المقالة</Button>
        </div>
      )}
    </FocusPage>
  );
}
