// The learner's level, and the first thing to do.
import type { ComponentChildren } from "preact";
import type { Level } from "@schema/level";
import { LinkButton } from "@ui/Button/LinkButton";
import { EndCard } from "@ui/EndCard/EndCard";

const LINES: Record<Level, string> = {
  A1: "هنبدأ من الأساس خطوة خطوة، وهتتفاجئ بنفسك قد إيه هتتحسن بسرعة.",
  A2: "أساسك موجود. هنبني عليه جمل أطول وكلام أكتر، وهتحس بالفرق قريب.",
  B1: "مستواك كويس فعلًا. هنشتغل على اللي بيخلّي كلامك طبيعي وواثق.",
  B2: "مستواك عالي. هندخل في التفاصيل اللي بتفرّق المتكلم الشاطر عن الممتاز.",
};

interface Props { level: Level; startAt: Level; score: { right: number; of: number } | null; next: { href: string; text: string }; children: ComponentChildren }

export function Result({ level, startAt, score, next, children }: Props) {
  const lines = [LINES[level]];
  if (score) lines.push(`جاوبت ${score.right} صح من ${score.of}.${score.right < score.of ? " الغلطات راحت للمراجعة عشان نثبّتها." : ""}`);
  if (level !== startAt) lines.push(`لسه مفيش دروس ${level}، فهنبدأ بأسهل حاجة عندنا: ${startAt}.`);
  return (
    <EndCard icon="graduation-cap" title={`مستواك ${level}`} lines={lines}>
      <LinkButton href={next.href} variant="primary" size="lg" block icon="chevron-left">{next.text}</LinkButton>
      {children}
    </EndCard>
  );
}
