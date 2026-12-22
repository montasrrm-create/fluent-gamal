// Why the microphone gave nothing, and what to do now. The same words in every exercise that listens.
import type { MicProblem } from "./capabilities";
import css from "./MicNote.module.css";

const TYPE = "أو اكتب الجملة بإيدك.";
const TEXT: Record<MicProblem, string> = {
  "denied": "المايك مقفول للموقع ده. افتح إعدادات الموقع من العلامة اللي جنب اللينك، واسمح بالمايك.",
  "no-mic": "المايك مش متاح دلوقتي. ممكن برنامج تاني بيستخدمه، أو طلب الإذن لسه مفتوح. دوس تاني.",
  "network": "تحويل الصوت لكلام محتاج نت، والاتصال وقف. اتأكد من النت ودوس تاني.",
  "server": `خدمة تحويل الصوت عندنا واقفة مؤقتًا. جرّب بعد شوية، ${TYPE}`,
  "no-speech": "مسمعتش كلام. قرّب الموبايل من بُقّك ودوس على المايك تاني.",
  "unsupported": `المتصفح ده مش بيحوّل الصوت لكلام. افتح الموقع من Google Chrome، ${TYPE}`,
};

export function MicNote({ problem }: { problem: MicProblem | null }) {
  return <p data-src={__FILE__} className={css.note} role="status">{problem && TEXT[problem]}</p>;
}
