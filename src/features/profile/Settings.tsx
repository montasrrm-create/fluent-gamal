// الإعدادات: the daily goal, the voice speed, the reminder, sounds, installing the app.
import type { ComponentChildren } from "preact";
import { VOICE_SPEED, type VoiceSpeed } from "@services/audio/speed";
import type { Push } from "@services/push/types";
import { Button } from "@ui/Button/Button";
import { Card } from "@ui/Card/Card";
import { Icon, type IconName } from "@ui/Icon/Icon";
import { Section } from "@ui/Page/Page";
import { Segmented, type Segment } from "@ui/Segmented/Segmented";
import { Switch } from "@ui/Switch/Switch";
import { Reminder } from "./Reminder";
import { Mixed } from "@ui/Mixed/Mixed";
import css from "./Settings.module.css";

const GOALS: Segment<number>[] = [{ value: 30, label: "30", hint: "خفيف" }, { value: 50, label: "50", hint: "عادي" }, { value: 100, label: "100", hint: "جامد" }, { value: 200, label: "200", hint: "وحش" }];
const SPEED_NAME: Record<VoiceSpeed, [string, string]> = { calm: ["هادي", "130 كلمة/د"], normal: ["عادي", "150 كلمة/د"], native: ["سريع", "سرعة الصوت الأصلية"] };
const SPEEDS = (Object.keys(VOICE_SPEED) as VoiceSpeed[]).map((v): Segment<VoiceSpeed> => ({ value: v, label: SPEED_NAME[v][0], hint: SPEED_NAME[v][1] }));

function Setting({ icon, title, hint, children }: { icon: IconName; title: string; hint: string; children: ComponentChildren }) {
  return (
    <Card>
      <div class={css.setting}><h3 class={css.title}><Icon name={icon} /> {title}</h3>{children}<p class={css.hint}><Mixed text={hint} /></p></div>
    </Card>
  );
}

interface Props {
  goal: number;
  speed: VoiceSpeed;
  sound: boolean;
  push: Push;
  onGoal: (g: number) => void;
  onSpeed: (s: VoiceSpeed) => void;
  onSound: (on: boolean) => void;
  onReminderOn: () => Promise<void>;
}

export function Settings(p: Props) {
  return (
    <Section title="الإعدادات" id="goal">
      <div data-src={__FILE__} class={css.list}>
        <Setting icon="target" title="هدف كل يوم" hint="عدد النقط اللي عايز تجمعها كل يوم. التمرين الواحد بيجيب حوالي 50.">
          <Segmented name="هدف كل يوم" options={GOALS} value={p.goal} onPick={p.onGoal} />
        </Setting>
        <Setting icon="gauge" title="سرعة النطق" hint="كل الأصوات في التطبيق بتمشي على السرعة دي، وزرار «أبطأ» بيبطّأها أكتر. دوس على أي سرعة وهتسمع مثال.">
          <Segmented name="سرعة النطق" options={SPEEDS} value={p.speed} onPick={p.onSpeed} />
        </Setting>
        <Reminder push={p.push} onTurnOn={p.onReminderOn} />
        <Card><Switch icon="volume-2" title="الأصوات" hint="الكليك، والصح والغلط" on={p.sound} onChange={p.onSound} /></Card>
        {p.push.state().canInstall && <Button block icon="smartphone" onClick={() => p.push.install()}>ثبّت التطبيق على جهازك</Button>}
      </div>
    </Section>
  );
}
