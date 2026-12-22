// من الأصل, the whole step: every clip has a play button (the video loads only when asked), its explanation and terms.
import { useState } from "react";
import { Button } from "@ui/Button/Button";
import { Card } from "@ui/Card/Card";
import { Icon } from "@ui/Icon/Icon";
import { Mixed } from "@ui/Mixed/Mixed";
import { Rich } from "@ui/Rich/Rich";
import { SpeakButton } from "../_core/SpeakButton";
import type { ContentViewProps } from "../_core/view";
import { embedUrl, timeLabel, type Clip, type ClipsData } from "./kind";
import css from "./View.module.css";

function ClipCard({ clip }: { clip: Clip }) {
  const [playing, setPlaying] = useState(false);
  return (
    <Card>
      <h3 className={css.title}><Mixed text={clip.title} /></h3>
      <div className={css.frame}>
        {playing
          ? <iframe className={css.video} src={embedUrl(clip)} title={clip.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
          : <Button icon="play" onClick={() => setPlaying(true)}>شغّل اللقطة <bdi>{timeLabel(clip.start)}</bdi></Button>}
      </div>
      <Rich html={clip.html} />
      {(clip.terms ?? []).map(([en, ar]) => (
        <p key={en} className={css.term}>
          <SpeakButton text={en} rate={0.85} label={`اسمع ${en}`} />
          <b lang="en" dir="ltr">{en}</b><span>{ar}</span>
        </p>
      ))}
    </Card>
  );
}

export default function ClipsView({ data, onDone }: ContentViewProps<ClipsData>) {
  return (
    <div data-src={__FILE__} className={css.clips}>
      <h2 className={css.head}><Icon name="play" /> اسمع اللحظة الحقيقية</h2>
      <p className={css.lead}>كل لقطة بتشتغل من الفيديو الرسمي عند الثانية المظبوطة. اسمعها مرة، واقرا الشرح، وبعدين اسمعها تاني وإنت فاهم.</p>
      {data.items.map((c, i) => <ClipCard key={i} clip={c} />)}
      <Button variant="primary" block icon="circle-check" onClick={onDone}>كمّل</Button>
    </div>
  );
}
