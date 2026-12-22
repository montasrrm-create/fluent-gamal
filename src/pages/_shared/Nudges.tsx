// The two gentle offers, one at a time and only when they make sense: save your progress (guests), a daily reminder.
import type { Services } from "@services/app";
import { isSnoozed, snooze, type Offer } from "@services/progress/snooze";
import { Nudge } from "@ui/Nudge/Nudge";
import { toast } from "@ui/Toast/toast";
import { useStore } from "@ui/hooks/useStore";
import { useApp } from "./app";

const SAYS = {
  on: ["تمام، هنفكّرك كل يوم في وقت مذاكرتك", "ok"],
  denied: ["الإشعارات اتقفلت. تقدر تفتحها من إعدادات المتصفح", "bad"],
  failed: ["ماقدرناش نفعّل التذكير على الجهاز ده", "bad"],
} as const;

export async function turnReminderOn(push: Services["push"]): Promise<void> {
  const [text, tone] = SAYS[await push.enable()];
  toast(text, tone);
}

export function SignInNudge({ onDismiss }: { onDismiss?: () => void }) {
  const { signIn } = useApp();
  return <Nudge icon="cloud" action={{ text: "سجّل بحساب Google", run: signIn }} onDismiss={onDismiss}>سجّل عشان تقدّمك يتحفظ على أي جهاز.</Nudge>;
}

const MIN_POINTS = 30;

/** `first`: which offer wins when both fit */
export function Nudges({ first }: { first: Offer }) {
  const { progress, auth, push } = useApp();
  const s = useStore(progress, p => p.get()), guest = useStore(auth, a => a.state()).status === "guest", p = useStore(push, x => x.state());
  const today = progress.today(), lessons = Object.keys(s.done).length;
  const hide = (offer: Offer) => () => progress.update(st => snooze(st, offer, Date.now()));
  const fits: Record<Offer, boolean> = {
    signIn: guest && !isSnoozed(s, "signIn", today) && (lessons > 0 || s.xp >= MIN_POINTS),
    reminder: !p.on && !p.denied && lessons > 0 && !isSnoozed(s, "reminder", today) && (p.supported || p.needsInstall),
  };
  const offer = fits[first] ? first : fits.signIn ? "signIn" : fits.reminder ? "reminder" : null;
  if (offer === "signIn") return <SignInNudge onDismiss={hide("signIn")} />;
  if (offer !== "reminder") return null;
  return p.needsInstall
    ? <Nudge icon="bell" onDismiss={hide("reminder")}>عشان نفكّرك كل يوم: دوس «مشاركة»، وبعدين «إضافة إلى الشاشة الرئيسية»، وافتح التطبيق من هناك.</Nudge>
    : <Nudge icon="bell" action={{ text: "فعّل التذكير اليومي", run: () => void turnReminderOn(push) }} onDismiss={hide("reminder")}>نفكّرك بكرة في نفس الوقت؟</Nudge>;
}
