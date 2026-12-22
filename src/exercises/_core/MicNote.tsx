// Why the microphone gave nothing, and what to do now. The same words in every exercise that listens.
import type { MicProblem } from "./capabilities";
import { MicDownload } from "./MicDownload";
import type { MicState } from "./useListen";
import css from "./MicNote.module.css";

const TYPE = "أو اكتب الجملة بإيدك.";
const TEXT: Record<Exclude<MicProblem, "download">, string> = {
  "denied": "المايك مقفول للموقع ده. افتح إعدادات الموقع من العلامة اللي جنب اللينك، واسمح بالمايك.",
  "no-mic": "المايك مش متاح دلوقتي. ممكن برنامج تاني بيستخدمه، أو طلب الإذن لسه مفتوح. دوس تاني.",
  "network": "تحويل الصوت لكلام محتاج نت، والاتصال وقف. اتأكد من النت ودوس تاني.",
  "server": `خدمة تحويل الصوت عندنا واقفة مؤقتًا. جرّب بعد شوية، ${TYPE}`,
  "no-speech": "مسمعتش كلام. قرّب الموبايل من بُقّك ودوس على المايك تاني.",
  "unsupported": `المتصفح ده مش بيحوّل الصوت لكلام. افتح الموقع من Google Chrome، ${TYPE}`,
};

const LIVE: Partial<Record<MicState, string>> = { asking: "بفتح المايك… لو ظهرت رسالة من المتصفح، اسمح بالمايك.", open: "اتكلم، سامعك. لما تخلّص دوس على المايك تاني.", working: "بشوف قلت إيه…" };

/** `state`: for the small mic beside a text box, which has no words of its own */
export function MicNote({ problem, state = "off" }: { problem: MicProblem | null; state?: MicState }) {
  if (problem === "download" && !LIVE[state]) return <MicDownload />;
  return <p data-src={__FILE__} className={LIVE[state] ? `${css.note} ${css.live}` : css.note} role="status">{LIVE[state] ?? (problem && problem !== "download" ? TEXT[problem] : null)}</p>;
}
