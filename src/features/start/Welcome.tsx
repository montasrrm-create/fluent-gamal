// The first screen: what this is, and what happens next.
import { Button } from "@ui/Button/Button";
import { Icon, type IconName } from "@ui/Icon/Icon";
import css from "./Start.module.css";

const NEXT: { icon: IconName; text: string }[] = [
  { icon: "sparkles", text: "تختار المواضيع اللي تهمّك" },
  { icon: "graduation-cap", text: "تبدأ من السهل وتطلع واحدة واحدة" },
  { icon: "target", text: "وبعدها تمرين ورا تمرين على قدّك" },
];

export function Welcome({ name, onGo, onSignIn }: { name: string | null; onGo: () => void; onSignIn: () => void }) {
  return (
    <section data-src={__FILE__} className={css.screen}>
      <img className={css.logo} src="/icons/fv-192.png" alt="" width={96} height={96} />
      <h1 className={css.title}>أهلًا بيك في <bdi>FluentVibes</bdi></h1>
      <p className={css.text}>إنجليزي من الحاجات اللي بتحبها: حكايات، وبيزنس، وراب، وتكنولوجيا. تمرين صغير كل يوم، ومن غير ملل.</p>
      <ul className={css.list}>{NEXT.map(n => <li key={n.text}><Icon name={n.icon} /><span>{n.text}</span></li>)}</ul>
      <Button variant="primary" size="lg" block icon="chevron-left" onClick={onGo}>يلا نبدأ</Button>
      {name === null ? <Button variant="ghost" icon="cloud" onClick={onSignIn}>عندي حساب، هسجّل دخول</Button> : <p className={css.text}>مسجّل باسم <bdi>{name}</bdi></p>}
    </section>
  );
}
