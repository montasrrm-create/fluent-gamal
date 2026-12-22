// The two gentle offers, one at a time and only when they make sense: save your progress (guests), a daily reminder.
import type { Services } from "@services/app";
import type { State } from "@services/progress/state";
import type { Push, PushState } from "@services/push/types";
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

/** the offers that make sense now */
function fitting(s: State, today: string, guest: boolean, p: PushState): Record<Offer, boolean> {
  const lessons = Object.keys(s.done).length, canRemind = p.supported || p.needsInstall;
  return {
    signIn: guest && !isSnoozed(s, "signIn", today) && (lessons > 0 || s.xp >= MIN_POINTS),
    reminder: canRemind && !p.on && !p.denied && lessons > 0 && !isSnoozed(s, "reminder", today),
  };
}

function ReminderNudge({ push, onDismiss }: { push: Push; onDismiss: () => void }) {
  return push.state().needsInstall
    ? <Nudge icon="bell" onDismiss={onDismiss}>عشان نفكّرك كل يوم: دوس «مشاركة»، وبعدين «إضافة إلى الشاشة الرئيسية»، وافتح التطبيق من هناك.</Nudge>
    : <Nudge icon="bell" action={{ text: "فعّل التذكير اليومي", run: () => void turnReminderOn(push) }} onDismiss={onDismiss}>نفكّرك بكرة في نفس الوقت؟</Nudge>;
}

/** `first`: which offer wins when both fit */
export function Nudges({ first }: { first: Offer }) {
  const { progress, auth, push } = useApp();
  const s = useStore(progress, p => p.get()), guest = useStore(auth, a => a.state()).status === "guest", p = useStore(push, x => x.state());
  const hide = (offer: Offer) => () => progress.update(st => snooze(st, offer, Date.now()));
  const fits = fitting(s, progress.today(), guest, p), offer = ([first, "signIn", "reminder"] as const).find(o => fits[o]);
  if (offer === "signIn") return <SignInNudge onDismiss={hide("signIn")} />;
  return offer ? <ReminderNudge push={push} onDismiss={hide("reminder")} /> : null;
}
