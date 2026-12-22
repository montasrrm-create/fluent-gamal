// Our own screen before Google's window: why to sign in, then ONE button. The Google window opens inside that tap
// (browsers block it otherwise).
import { useEffect, useState } from "react";
import type { Auth } from "@services/contracts";
import { Button } from "@ui/Button/Button";
import { Icon, type IconName } from "@ui/Icon/Icon";
import { toast } from "@ui/Toast/toast";
import css from "./SignInSheet.module.css";

const WHY: { icon: IconName; text: string }[] = [
  { icon: "cloud", text: "نقطك ودروسك وغلطاتك محفوظين على حسابك، مش على الجهاز ده بس." },
  { icon: "smartphone", text: "ابدأ على الموبايل وكمّل على الكمبيوتر من نفس المكان." },
  { icon: "sparkles", text: "لو مشترك في Pro، اشتراكك بيتفتح أول ما تسجّل." },
];

export function SignInSheet({ auth, onClose }: { auth: Auth; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, []);
  const go = async () => {
    setBusy(true);
    const r = await auth.signInWithGoogle();
    setBusy(false);
    if (r === "failed") toast("ماقدرناش نسجّل الدخول، جرّب تاني", "bad");
    if (r === "ok") { toast("أهلًا بيك، تقدّمك بقى محفوظ", "ok"); onClose(); }
  };
  return (
    <div data-src={__FILE__} className={css.back} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={css.sheet} role="dialog" aria-modal="true" aria-label="تسجيل الدخول">
        <div className={css.close}><Button variant="ghost" icon="x" label="مش دلوقتي" onClick={onClose} /></div>
        <img src="/icons/fv-192.png" alt="" width="64" height="64" />
        <h2 className={css.title}>احفظ تقدّمك، وكمّل من أي جهاز</h2>
        <ul className={css.why}>{WHY.map(w => <li key={w.icon}><Icon name={w.icon} /><span>{w.text}</span></li>)}</ul>
        <Button variant="primary" size="lg" block busy={busy} onClick={() => void go()}>كمّل بحساب <bdi>Google</bdi></Button>
        <p className={css.note}>بناخد اسمك وصورتك وإيميلك بس، ومش هننشر أي حاجة باسمك.</p>
      </div>
    </div>
  );
}
