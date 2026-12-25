// «بتحب إيه؟»: one topic or more.
import { useState } from "react";
import type { Track } from "@schema/catalog";
import { AdultBadge } from "@ui/Badge/Badge";
import { Button } from "@ui/Button/Button";
import { Icon } from "@ui/Icon/Icon";
import { Mixed } from "@ui/Mixed/Mixed";
import { TrackIcon } from "@ui/TrackIcon/TrackIcon";
import css from "./Start.module.css";

interface Props { tracks: Track[]; chosen: string[]; action: string; onSave: (ids: string[]) => void }

export function Interests({ tracks, chosen, action, onSave }: Props) {
  const [picked, setPicked] = useState(() => new Set(chosen));
  const toggle = (id: string) => setPicked(old => {
    const next = new Set(old);
    if (!next.delete(id)) next.add(id);
    return next;
  });
  const ids = tracks.map(t => t.id).filter(id => picked.has(id));
  return (
    <section data-src={__FILE__} className={css.interests}>
      <h1 className={css.title}>بتحب إيه؟</h1>
      <p className={css.text}>اختار موضوع أو أكتر. الدروس هتيجي منهم، وتقدر تغيّرهم بعدين من البروفايل.</p>
      <div className={css.picks} role="group" aria-label="المواضيع">
        {tracks.map(t => (
          <button key={t.id} type="button" className={css.pick} aria-pressed={picked.has(t.id)} onClick={() => toggle(t.id)}>
            <TrackIcon track={t} />
            <span className={css.about}><b><Mixed text={t.name} /> {t.explicit && <AdultBadge />}</b>{t.desc && <span className={css.text}><Mixed text={t.desc} /></span>}</span>
            <span className={css.check}>{picked.has(t.id) && <Icon name="check" />}</span>
          </button>
        ))}
      </div>
      <div className={css.cta} data-bar>
        <Button variant="primary" size="lg" block icon="chevron-left" disabled={!ids.length} onClick={() => onSave(ids)}>{ids.length ? action : "اختار موضوع واحد على الأقل"}</Button>
      </div>
    </section>
  );
}
