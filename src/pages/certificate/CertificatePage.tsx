// certificate.html: the learner's Bit Skills as a certificate, all in English (docs/decisions/0010). For an account only.
// «نزّل PDF» downloads the file at once (pdf.ts, docs/decisions/0011): real text in the app's font, an Arabic name shaped right.
// If the file cannot be made (offline, the font did not load), the browser prints the same sheet alone on A4 landscape instead.
import { useEffect, useState } from "react";
import { HREF } from "@services/path/links";
import { bitSkills, earnedSkills, recordSkills, type BitSkill } from "@services/progress/skills";
import { Button } from "@ui/Button/Button";
import { LinkButton } from "@ui/Button/LinkButton";
import { FocusPage } from "@ui/FocusPage/FocusPage";
import { Notice } from "@ui/Notice/Notice";
import { Skeleton } from "@ui/Skeleton/Skeleton";
import { englishDate } from "@ui/text/dates";
import { directionOf } from "@ui/text/direction";
import { useStore } from "@ui/hooks/useStore";
import { downloadCertificate } from "./pdf";
import { useApp } from "../_shared/app";
import { usePath } from "../_shared/usePath";
import css from "./CertificatePage.module.css";

const NAME_KEY = "fluent_cert_name";
const toProfile = () => { location.href = `${HREF.profile}#skills`; };

function Sheet({ name, skills, today }: { name: string; skills: BitSkill[]; today: string }) {
  return (
    <article className={css.sheet} lang="en" dir="ltr" aria-label="Certificate" data-print>
      <div className={css.frame}>
        <header className={css.brand}><img src="/icons/fv-192.png" alt="" width="44" height="44" /><span>FluentVibes</span></header>
        <p className={css.kicker}>Certificate of Bit Skills</p>
        <p className={css.line}>This certifies that</p>
        <p className={css.name} dir={directionOf(name)}>{name}</p>
        <p className={css.line}>has earned the following Bit Skills in English:</p>
        <ul className={`${css.skills} ${skills.length > 8 ? css.lots : skills.length > 4 ? css.many : ""}`}>{skills.map(k => <li key={k.id}><b>{k.name}</b><span>Earned {englishDate(k.earned ?? today)}</span></li>)}</ul>
        <p className={css.about}>FluentVibes teaches bit skills — small, real-world skills — and the English that comes with them: business, documentation, rap, AI and more.</p>
        <footer className={css.foot}><span>Issued {englishDate(today)}</span><span>{skills.length} Bit {skills.length === 1 ? "Skill" : "Skills"}</span><span>fluent-gamal.pages.dev</span></footer>
      </div>
    </article>
  );
}

function Ready({ account, skills, today }: { account: string; skills: BitSkill[]; today: string }) {
  const { store } = useApp(), [name, setName] = useState(() => { const kept = store.read(NAME_KEY); return typeof kept === "string" ? kept : account; });
  useEffect(() => { document.title = "Certificate — FluentVibes"; }, []);
  const change = (v: string) => { setName(v); store.write(NAME_KEY, v); };
  const [busy, setBusy] = useState(false), shown = name.trim() || account;
  const download = async () => {
    setBusy(true);
    try { await downloadCertificate({ name: shown, skills: skills.map(k => ({ name: k.name, earned: k.earned ?? today })), today }); }
    catch { window.print(); }
    finally { setBusy(false); }
  };
  return (
    <div data-src={__FILE__} className={css.page}>
      <div className={css.controls}>
        <label className={css.field}>
          <span>الاسم اللي هيتكتب في الشهادة</span>
          <input value={name} onChange={e => change(e.target.value)} dir={name ? directionOf(name) : "ltr"} placeholder="Your name" maxLength={60} autoComplete="name" />
        </label>
        <p className={css.hint}>لو هتحطها في الـ CV اكتب اسمك بالإنجليزي. الشهادة بتنزل ملف PDF على جهازك على طول.</p>
        <Button variant="primary" block icon="graduation-cap" disabled={busy} onClick={() => void download()}>{busy ? "بنجهّز الملف…" : "نزّل PDF"}</Button>
      </div>
      <div className={css.preview}><Sheet name={shown} skills={skills} today={today} /></div>
    </div>
  );
}

export function CertificatePage() {
  const app = useApp(), path = usePath(), auth = useStore(app.auth, a => a.state()), today = app.progress.today();
  const skills = path ? bitSkills(path.state, path.catalog, path.plan) : null;
  useEffect(() => { if (skills) app.progress.update(s => recordSkills(s, skills, today)); }, [Boolean(skills)]);
  // the remembered account while Firebase answers, like the profile: the page never flashes «sign in» at a signed-in learner
  const user = auth.status === "signed-in" ? auth.user : auth.status === "loading" ? auth.remembered : null;
  const body = () => {
    if (!skills || (auth.status === "loading" && !user)) return <Skeleton />;
    if (!user)
      return <Notice icon="graduation-cap" title="الشهادة لصاحب حساب" body="سجّل دخول بحساب Google عشان شهادتك يبقى عليها اسمك، وتقدّمك يتحفظ."><Button variant="primary" block onClick={app.signIn}>الدخول بحساب Google</Button></Notice>;
    const earned = earnedSkills(skills);
    if (!earned.length)
      return <Notice icon="medal" title="لسه مفيش مهارة اتحققت" body="خلّص كل حاجة في مسار واحد، وهتلاقي المهارة دي في شهادتك."><LinkButton block href={HREF.topics}>كل المواضيع</LinkButton></Notice>;
    return <Ready account={user.name || user.email} skills={earned} today={today} />;
  };
  return <FocusPage closeLabel="ارجع للبروفايل" onClose={toProfile} top={<b>شهادتك</b>}>{body()}</FocusPage>;
}
