// تذكير يومي: on/off, at what time, and a test. Says what to do when the browser does not allow it.
import type { Push } from "@services/push/types";
import { Button } from "@ui/Button/Button";
import { Card } from "@ui/Card/Card";
import { Icon } from "@ui/Icon/Icon";
import { Switch } from "@ui/Switch/Switch";
import { toast } from "@ui/Toast/toast";
import { useBusy } from "@ui/hooks/useBusy";
import { useStore } from "@ui/hooks/useStore";
import { hourText, REMINDER_HOURS } from "./hours";
import css from "./Settings.module.css";

const TESTED = { sent: ["اتبعت، بص على الإشعارات", "ok"], slow_down: ["استنى دقيقة وجرّب تاني", "bad"], failed: ["ماوصلش، جرّب كمان شوية", "bad"] } as const;

function Time({ push, minute }: { push: Push; minute: number | null }) {
  const [busy, run] = useBusy();
  const pick = async (value: string) => {
    const ok = await push.setMinute(value === "auto" ? null : Number(value));
    toast(ok ? "اتغيّر وقت التذكير" : "ماتغيّرش، جرّب تاني", ok ? "ok" : "bad");
  };
  const test = async () => { const [text, tone] = TESTED[await push.test()]; toast(text, tone); };
  return (
    <div className={css.row}>
      <select className={css.select} aria-label="وقت التذكير" value={minute === null ? "auto" : String(minute)} onChange={e => void pick(e.currentTarget.value)}>
        <option value="auto">تلقائي: في وقت مذاكرتك</option>
        {REMINDER_HOURS.map(h => <option key={h} value={String(h * 60)}>{hourText(h)}</option>)}
      </select>
      <Button variant="ghost" icon="bell" busy={busy} onClick={() => run(test)}>ابعت تجربة</Button>
    </div>
  );
}

export function Reminder({ push, onTurnOn }: { push: Push; onTurnOn: () => Promise<void> }) {
  const p = useStore(push, x => x.state()), [busy, run] = useBusy();
  if (p.needsInstall) {
    return (
      <Card><div data-src={__FILE__} className={css.setting}><h3 className={css.title}><Icon name="bell" /> تذكير يومي</h3>
        <p className={css.hint}>على الآيفون: دوس <b>مشاركة</b> وبعدين <b>إضافة إلى الشاشة الرئيسية</b>، وافتح التطبيق من هناك عشان التذكير يشتغل.</p></div></Card>
    );
  }
  if (!p.supported) return null;
  const change = (on: boolean) => run(async () => {
    if (on) { await onTurnOn(); return; }
    await push.disable();
    toast("وقّفنا التذكير اليومي", "info");
  });
  return (
    <Card>
      <div data-src={__FILE__} className={css.setting}>
        <Switch icon="bell" title="تذكير يومي" on={p.on} disabled={p.denied || busy} onChange={change} />
        {p.denied ? <p className={css.hint}>الإشعارات مقفولة للموقع ده. افتحها من إعدادات المتصفح (علامة القفل جنب اللينك).</p>
          : p.on ? <Time push={push} minute={p.minute} /> : <p className={css.hint}>مرة واحدة في اليوم، ومش هنبعت لو ذاكرت خلاص.</p>}
      </div>
    </Card>
  );
}
