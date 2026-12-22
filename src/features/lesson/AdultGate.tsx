// Before the first lesson of an explicit (+18) track: the learner confirms once (saved in the profile).
import { Button } from "@ui/Button/Button";
import { Notice } from "@ui/Notice/Notice";

export function AdultGate({ onConfirm, onBack }: { onConfirm: () => void; onBack: () => void }) {
  return (
    <main data-src={__FILE__}>
      <Notice icon="triangle-alert" title="تنبيه: ألفاظ صريحة (+18)"
        body="المسار ده بيعلّمك إنجليزي الشارع والراب والإنترنت زي ما بيتقال بجد: شتايم، وألفاظ جنسية، وإهانات، وكلمات عنصرية بنشرحها عشان تفهمها لما تسمعها وتعرف إمتى ماتقولهاش. لو سنّك أقل من 18 أو مش مرتاح للكلام ده، ارجع واختار مسار تاني.">
        <Button variant="primary" block onClick={onConfirm}>أنا فوق 18، كمّل</Button>
        <Button block icon="house" onClick={onBack}>رجوع</Button>
      </Notice>
    </main>
  );
}
