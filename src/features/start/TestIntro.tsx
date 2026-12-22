// Before the level test: how long it takes and how it works; a beginner may skip it.
import { Button } from "@ui/Button/Button";
import { Icon } from "@ui/Icon/Icon";
import css from "./Start.module.css";

export function TestIntro({ ready, onStart, onSkip }: { ready: boolean; onStart: () => void; onSkip: () => void }) {
  return (
    <section data-src={__FILE__} className={css.screen}>
      <span className={css.badge}><Icon name="gauge" /></span>
      <h1 className={css.title}>نعرف مستواك في 3 دقايق</h1>
      <p className={css.text}>حوالي 12 سؤال صغيّر: قواعد، وكلمات، وقراية، وسماع. الأسئلة بتصعب وبتسهل على حسب إجاباتك، فماتقلقش لو حاجة طلعت صعبة.</p>
      <Button variant="primary" size="lg" block icon="chevron-left" busy={!ready} onClick={onStart}>ابدأ الاختبار</Button>
      <Button variant="ghost" onClick={onSkip}>أنا لسه مبتدئ، ابدأ من الأول</Button>
    </section>
  );
}
