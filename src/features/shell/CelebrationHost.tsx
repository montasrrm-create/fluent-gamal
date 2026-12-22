// Shows queued celebrations one after another. show() is called at calm moments (page opened, lesson or round over).
import { useEffect, useState } from "preact/hooks";
import type { Celebrations } from "@services/progress/celebrations";
import type { Celebration as Item } from "@services/progress/milestones";
import { Celebration } from "@ui/Celebration/Celebration";

interface Props {
  celebrations: Celebrations;
  sound: (name: "done" | "right") => void;
  /** goes up at every calm moment */
  moment: number;
}

export function CelebrationHost({ celebrations, sound, moment }: Props) {
  const [item, setItem] = useState<Item | null>(null);
  const next = () => {
    const c = celebrations.next();
    if (c) sound(c.big ? "done" : "right");
    setItem(c);
  };
  useEffect(() => { if (moment > 0 && !item) next(); }, [moment]);
  if (!item) return null;
  return <Celebration key={item.title} icon={item.ic} kicker={item.kicker} title={item.title} line={item.line} onClose={next} />;
}
