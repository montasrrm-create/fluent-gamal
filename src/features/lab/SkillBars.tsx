// One bar per skill, the weakest first.
import { skillName } from "@exercises/_lab/lab";
import type { SkillScore } from "@services/progress/lab";
import { ProgressBar } from "@ui/ProgressBar/ProgressBar";
import css from "./Lab.module.css";

export function SkillBars({ skills }: { skills: SkillScore[] }) {
  return (
    <ul data-src={__FILE__} className={css.skills}>
      {skills.map(s => <li key={s.skill}><span className={css.skill}><span>{skillName(s.skill)}</span><bdi>{s.score}%</bdi></span><ProgressBar value={s.score / 100} label={skillName(s.skill)} /></li>)}
    </ul>
  );
}
