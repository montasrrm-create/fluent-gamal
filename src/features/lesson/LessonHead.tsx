// What this lesson is: its track, length, level, title and the intro line. Shown on the first screen.
import type { Track } from "@schema/catalog";
import type { Lesson } from "@schema/lesson";
import { Badge } from "@ui/Badge/Badge";
import { Mixed } from "@ui/Mixed/Mixed";
import { Rich } from "@ui/Rich/Rich";
import { TrackIcon } from "@ui/TrackIcon/TrackIcon";
import css from "./LessonHead.module.css";

export function LessonHead({ lesson, track }: { lesson: Lesson; track: Track | undefined }) {
  return (
    <header data-src={__FILE__} class={css.head}>
      <p class={css.line}>
        <TrackIcon track={track} />
        {track && <span><Mixed text={track.name} /></span>}
        <span>{lesson.minutes} دقايق</span>
        <Badge>{lesson.lvl}</Badge>
      </p>
      <h1 class={css.title}><Mixed text={lesson.title} /></h1>
      {lesson.intro && <Rich html={lesson.intro} />}
    </header>
  );
}
