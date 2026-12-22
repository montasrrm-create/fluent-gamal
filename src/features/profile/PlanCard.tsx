// «خطتك»: free or Pro, until when, subscribe or renew on WhatsApp, and past subscriptions.
import type { SubscriptionView, Subscription } from "@services/billing/subscription";
import { Badge } from "@ui/Badge/Badge";
import { Button } from "@ui/Button/Button";
import { LinkButton } from "@ui/Button/LinkButton";
import { Card } from "@ui/Card/Card";
import { Icon } from "@ui/Icon/Icon";
import { Skeleton } from "@ui/Skeleton/Skeleton";
import { dayText, monthsText, statusText, whatsappLink } from "./plan";
import css from "./PlanCard.module.css";

function Head({ pro }: { pro: boolean }) {
  return (
    <div className={css.head}>
      <span className={css.icon}><Icon name={pro ? "sparkles" : "book-open"} /></span>
      <div><span className={css.hint}>خطتك</span><b className={css.plan}>{pro ? <bdi>Pro</bdi> : "المجانية"}</b></div>
    </div>
  );
}

function History({ items }: { items: Subscription["history"] }) {
  if (!items.length) return null;
  return (
    <details className={css.history}>
      <summary>سجل الاشتراكات (<bdi>{items.length}</bdi>)</summary>
      <ul>
        {items.map(h => (
          <li key={h.starts_at + h.status}>
            <span><bdi>Pro</bdi> · {monthsText(h.months)}</span>
            <span className={css.hint}>من <bdi>{dayText(h.starts_at)}</bdi> لحد <bdi>{dayText(h.ends_at)}</bdi></span>
            <Badge tone={h.status === "active" ? "gold" : "plain"}>{statusText(h.status)}</Badge>
          </li>
        ))}
      </ul>
    </details>
  );
}

function Guest({ onSignIn }: { onSignIn: () => void }) {
  return (
    <>
      <Head pro={false} />
      <p className={css.hint}>كل الدروس والقواعد الموجودة دلوقتي مجانية. <bdi>Pro</bdi> فيه محتوى جديد بيتضاف كل شوية.</p>
      <Button block icon="cloud" onClick={onSignIn}>سجّل دخول الأول عشان تشترك</Button>
    </>
  );
}

/** what the plan gives now, or why it is not known */
function State({ pro, until, stale }: { pro: boolean; until: string | null; stale: boolean }) {
  return (
    <>
      {stale && <p className={css.hint}><Icon name="triangle-alert" /> مش قادرين نجيب بيانات الاشتراك دلوقتي. جرّب تاني بعد شوية.</p>}
      {pro && until && <p className={css.line}><Icon name="timer" /> شغال لحد <bdi>{dayText(until)}</bdi></p>}
      {!pro && !stale && <p className={css.hint}>كل الدروس والقواعد الحالية مجانية ليك. <bdi>Pro</bdi> بيفتح المحتوى الجديد اللي بيتضاف كل شوية.</p>}
    </>
  );
}

function Member({ view, email }: { view: SubscriptionView; email: string }) {
  const { sub, stale } = view, pro = sub?.plan === "pro";
  return (
    <>
      <Head pro={pro} />
      <State pro={pro} until={sub?.ends_at ?? null} stale={stale} />
      <LinkButton href={whatsappLink(sub?.email ?? email)} external block variant={pro ? "secondary" : "primary"} icon="messages-square">
        {pro ? "جدّد الاشتراك على واتساب" : "اشترك في Pro"}
      </LinkButton>
      {!pro && <p className={css.hint}>هيفتح واتساب برسالة جاهزة فيها إيميلك، وبنفعّلك في أقرب وقت.</p>}
      <History items={sub?.history ?? []} />
    </>
  );
}

/** `email` null = a guest; `view` null = still loading */
export function PlanCard({ email, view, onSignIn }: { email: string | null; view: SubscriptionView | null; onSignIn: () => void }) {
  return (
    <div data-src={__FILE__} id="pro" className={css.anchor}>
      <Card><div className={css.box}>{email === null ? <Guest onSignIn={onSignIn} /> : view ? <Member view={view} email={email} /> : <Skeleton />}</div></Card>
    </div>
  );
}
