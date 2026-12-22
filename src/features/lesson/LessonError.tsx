// Why a lesson can't open, in words the learner understands, with the one useful action.
import { Button } from "@ui/Button/Button";
import { Card } from "@ui/Card/Card";
import { Icon, type IconName } from "@ui/Icon/Icon";
import type { LoadError } from "./load";
import css from "./LessonError.module.css";

const TEXT: Record<LoadError, { icon: IconName; title: string; body: string }> = {
  not_found: { icon: "search", title: "الدرس ده مش موجود", body: "يمكن اللينك قديم أو الدرس اتشال." },
  offline: { icon: "cloud", title: "مش قادرين نجيب الدرس", body: "اتأكد من النت وجرّب تاني." },
  sign_in: { icon: "lock", title: "الدرس ده من خطة Pro", body: "سجّل دخول الأول، وهنشوف خطتك." },
  pro_required: { icon: "lock", title: "الدرس ده من خطة Pro", body: "اشترك في Pro عشان تفتح المحتوى الجديد. مسارك المجاني شغال عادي." },
  bad_data: { icon: "search", title: "الدرس ده فيه مشكلة", body: "سجّلنا المشكلة وهنصلّحها. جرّب درس تاني دلوقتي." },
  invalid: { icon: "search", title: "الدرس ده فيه مشكلة", body: "سجّلنا المشكلة وهنصلّحها. جرّب درس تاني دلوقتي." },
};

interface Props { error: LoadError; onRetry: () => void; onSignIn: () => void; onHome: () => void }

export function LessonError({ error, onRetry, onSignIn, onHome }: Props) {
  const t = TEXT[error];
  return (
    <main data-src={__FILE__} class={css.page}>
      <Card>
        <div class={css.box}>
          <span class={css.badge}><Icon name={t.icon} /></span>
          <h1 class={css.title}>{t.title}</h1>
          <p class={css.body}>{t.body}</p>
          {error === "offline" && <Button variant="primary" block icon="rotate-ccw" onClick={onRetry}>جرّب تاني</Button>}
          {error === "sign_in" && <Button variant="primary" block icon="cloud" onClick={onSignIn}>سجّل دخول</Button>}
          <Button block icon="house" onClick={onHome}>الرئيسية</Button>
        </div>
      </Card>
    </main>
  );
}
