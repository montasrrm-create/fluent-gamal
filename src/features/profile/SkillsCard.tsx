// «مهاراتك»: the Bit Skills the learner earned, the ones under way, and the way to the certificate (docs/decisions/0010).
import type { Track } from "@schema/catalog";
import type { BitSkill } from "@services/progress/skills";
import { Button } from "@ui/Button/Button";
import { LinkButton } from "@ui/Button/LinkButton";
import { Card } from "@ui/Card/Card";
import { Icon } from "@ui/Icon/Icon";
import { ProgressBar } from "@ui/ProgressBar/ProgressBar";
import { TrackIcon } from "@ui/TrackIcon/TrackIcon";
import { countedNoun } from "@ui/text/count";
import { arabicDate } from "@ui/text/dates";
import css from "./SkillsCard.module.css";

interface Props {
  skills: BitSkill[];
  /** signed in: the certificate is for an account only */
  signedIn: boolean;
  certificate: string;
  topics: string;
  onSignIn: () => void;
}

const look = (k: BitSkill): Track => ({ id: k.id, name: k.track, ...(k.icon ? { icon: k.icon } : {}), ...(k.color ? { color: k.color } : {}) });
const skillsWord = (n: number) => (n === 1 ? "مهارة واحدة" : countedNoun(n, "مهارة", "مهارات"));

function Row({ skill: k }: { skill: BitSkill }) {
  return (
    <li className={css.row}>
      <TrackIcon track={look(k)} />
      <div className={css.text}>
        <b className={css.name} lang="en" dir="ltr">{k.name}</b>
        <span className={css.hint}>{k.earned ? `${k.track} · ${arabicDate(k.earned)}` : `${k.track} · ${k.done} من ${k.total}`}</span>
        {!k.earned && <ProgressBar value={k.done / (k.total || 1)} label={`${k.name}: ${k.done} من ${k.total}`} />}
      </div>
      {k.earned && <Icon name="medal" />}
    </li>
  );
}

function Certificate({ earned, signedIn, href, onSignIn }: { earned: number; signedIn: boolean; href: string; onSignIn: () => void }) {
  if (!signedIn) return <Button block icon="graduation-cap" onClick={onSignIn}>سجّل دخول عشان تنزّل شهادتك</Button>;
  if (!earned) return <p className={css.hint}>أول ما تخلّص مهارة، هتقدر تنزّل شهادتك PDF وتحطها في الـ CV.</p>;
  return <LinkButton block variant="primary" icon="graduation-cap" href={href}>شهادتك PDF</LinkButton>;
}

export function SkillsCard({ skills, signedIn, certificate, topics, onSignIn }: Props) {
  const earned = skills.filter(k => k.earned), going = skills.filter(k => !k.earned && k.done > 0), rest = skills.length - earned.length - going.length;
  return (
    <Card>
      <div data-src={__FILE__} className={css.box} id="skills">
        <div className={css.head}>
          <h2 className={css.title}>مهاراتك <span lang="en" dir="ltr">(Bit Skills)</span></h2>
          <p className={css.hint}>كل مسار مهارة صغيرة بالإنجليزي. خلّصه، وهتتضاف لحصيلتك ولشهادتك.</p>
        </div>
        <p className={css.count}><b>{earned.length ? skillsWord(earned.length) : "لسه مفيش"}</b> اتحققت</p>
        {earned.length + going.length > 0 && <ul className={css.list}>{[...earned, ...going].map(k => <Row key={k.id} skill={k} />)}</ul>}
        {rest > 0 && <a className={css.more} href={topics}>{`فيه كمان ${skillsWord(rest)} لسه ماتبدأتش`}<Icon name="chevron-left" /></a>}
        <Certificate earned={earned.length} signedIn={signedIn} href={certificate} onSignIn={onSignIn} />
      </div>
    </Card>
  );
}
