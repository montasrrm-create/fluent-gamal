// «خطتك»: free or Pro, until when, subscribe or renew on WhatsApp, and past subscriptions.
import type { SubscriptionView, Subscription } from "@services/billing/subscription";
import { Badge } from "@ui/Badge/Badge";
import { Button } from "@ui/Button/Button";
import { LinkButton } from "@ui/Button/LinkButton";
import { Card } from "@ui/Card/Card";
import { Icon } from "@ui/Icon/Icon";
import { Skeleton } from "@ui/Skeleton/Skeleton";
import { countedNoun } from "@ui/text/count";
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

/** what is free and what is not, from the same count as the home page's teaser; `locked` unknown while loading */
function Offer({ locked }: { locked: number | undefined }) {
  if (!locked) return <p className={css.hint}>{locked === 0 && "كل اللي في مواضيعك دلوقتي مجاني. "}<bdi>Pro</bdi> بيفتح المحتوى الزيادة اللي بيتضاف كل شوية.</p>;
  return <p className={css.hint}>فيه {countedNoun(locked, "درس وتمرين", "دروس وتمارين")} في مواضيعك محتاجين <bdi>Pro</bdi>، والباقي مجاني.</p>;
}

function Guest({ onSignIn, locked }: { onSignIn: () => void; locked: number | undefined }) {
  return (
    <>
      <Head pro={false} />
      <Offer locked={locked} />
      <Button block icon="cloud" onClick={onSignIn}>سجّل دخول الأول عشان تشترك</Button>
    </>
  );
}

/** what the plan gives now, or why it is not known */
function State({ pro, until, stale, locked }: { pro: boolean; until: string | null; stale: boolean; locked: number | undefined }) {
  return (
    <>
      {stale && <p className={css.hint}><Icon name="triangle-alert" /> مش قادرين نجيب بيانات الاشتراك دلوقتي. جرّب تاني بعد شوية.</p>}
      {pro && until && <p className={css.line}><Icon name="timer" /> شغال لحد <bdi>{dayText(until)}</bdi></p>}
      {!pro && !stale && <Offer locked={locked} />}
    </>
  );
}

function Member({ view, email, locked }: { view: SubscriptionView; email: string; locked: number | undefined }) {
  const { sub, stale } = view, pro = sub?.plan === "pro";
  return (
    <>
      <Head pro={pro} />
      <State pro={pro} until={sub?.ends_at ?? null} stale={stale} locked={locked} />
      <LinkButton href={whatsappLink(sub?.email ?? email)} external block variant={pro ? "secondary" : "primary"} icon="messages-square">
        {pro ? "جدّد الاشتراك على واتساب" : "اشترك في Pro"}
      </LinkButton>
      {!pro && <p className={css.hint}>هيفتح واتساب برسالة جاهزة فيها إيميلك، وبنفعّلك في أقرب وقت.</p>}
      <History items={sub?.history ?? []} />
    </>
  );
}

interface Props { email: string | null; view: SubscriptionView | null; locked?: number | undefined; onSignIn: () => void }

/** `email` null = a guest; `view` null = still loading */
export function PlanCard({ email, view, locked, onSignIn }: Props) {
  return (
    <div data-src={__FILE__} id="pro" className={css.anchor}>
      <Card><div className={css.box}>{email === null ? <Guest onSignIn={onSignIn} locked={locked} /> : view ? <Member view={view} email={email} locked={locked} /> : <Skeleton />}</div></Card>
    </div>
  );
}
