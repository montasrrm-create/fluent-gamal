// البروفايل: who you are, your plan, learning choices and settings: everything used rarely.
import { useEffect } from "react";
import { IdentityCard } from "@features/profile/IdentityCard";
import { PlanCard } from "@features/profile/PlanCard";
import { SkillsCard } from "@features/profile/SkillsCard";
import { savedLine } from "@features/profile/saved";
import { Settings } from "@features/profile/Settings";
import { HREF } from "@services/path/links";
import { lockedCount } from "@services/path/path";
import { profileOf } from "@services/progress/profile";
import { bitSkills, recordSkills } from "@services/progress/skills";
import type { State } from "@services/progress/state";
import { signOut } from "@services/session";
import { Button } from "@ui/Button/Button";
import { Icon } from "@ui/Icon/Icon";
import { Nudge } from "@ui/Nudge/Nudge";
import { Page, Section } from "@ui/Page/Page";
import { RowLink } from "@ui/RowLink/RowLink";
import { toast } from "@ui/Toast/toast";
import { countedNoun } from "@ui/text/count";
import { useBusy } from "@ui/hooks/useBusy";
import { useLoaded, useStore } from "@ui/hooks/useStore";
import { useApp } from "../_shared/app";
import { AppShell } from "../_shared/AppShell";
import { turnReminderOn } from "../_shared/Nudges";
import { useCelebrateOnOpen, usePath } from "../_shared/usePath";
import css from "./ProfilePage.module.css";

const SAMPLE = "Hi! Is this speed comfortable for you? Great, let's keep going.";
const topics = (n: number) => (n === 0 ? "لسه ماخترتش" : n === 1 ? "موضوع واحد" : n === 2 ? "موضوعين" : countedNoun(n, "موضوع", "مواضيع"));

/** the account shown: the confirmed one, or the remembered one while Firebase answers */
function useAccount() {
  const st = useStore(useApp().auth, a => a.state());
  return { user: st.status === "signed-in" ? st.user : st.status === "loading" ? st.remembered : null, confirmed: st.status === "signed-in" };
}

function Plan() {
  const app = useApp(), { user, confirmed } = useAccount(), path = usePath();
  const loaded = useLoaded(() => (confirmed ? app.billing.load() : Promise.resolve(null)), `${user?.uid ?? ""} ${String(confirmed)}`);
  const cached = app.billing.cached();
  // after subscribing, Pro content opens right away
  useEffect(() => { if (loaded?.sub && !loaded.stale && loaded.sub.plan !== app.plan.get()) void app.plan.refresh(); }, [loaded]);
  return <PlanCard locked={path ? lockedCount(path) : undefined} email={user ? user.email : null} view={loaded ?? (cached ? { sub: cached, stale: false } : null)} onSignIn={app.signIn} />;
}

/** the Bit Skills: computed from the catalog, and any skill complete now is kept as earned (so it stays when its track grows) */
function Skills({ signedIn }: { signedIn: boolean }) {
  const app = useApp(), path = usePath();
  const skills = path ? bitSkills(path.state, path.catalog, path.plan) : null;
  useEffect(() => { if (skills) app.progress.update(s => recordSkills(s, skills, app.progress.today())); }, [skills?.map(k => `${k.id}${k.done}/${k.total}`).join()]);
  return skills ? <SkillsCard skills={skills} signedIn={signedIn} certificate={HREF.certificate} topics={HREF.topics} onSignIn={app.signIn} /> : null;
}

function Learning({ state }: { state: State }) {
  return (
    <Section title="التعلّم">
      <RowLink href={HREF.topics} start={<Icon name="map" />} title="كل المواضيع" hint="اختار درس بنفسك" />
      <RowLink href={`${HREF.start}?step=interests`} start={<Icon name="pencil-line" />} title="غيّر اهتماماتك" hint={topics(profileOf(state).interests.length)} />
    </Section>
  );
}

function Choices({ state }: { state: State }) {
  const { progress, audio, push } = useApp();
  const set = (change: Partial<State>) => progress.update(s => ({ ...s, ...change, setAt: Date.now() }));
  return (
    <Settings goal={state.goal} speed={state.speed ?? "normal"} sound={state.sound !== false} push={push} onReminderOn={() => turnReminderOn(push)}
      onGoal={goal => { set({ goal }); toast(`هدفك بقى ${goal} نقطة في اليوم`); }}
      onSpeed={speed => { set({ speed }); void audio.speak(SAMPLE); }}
      onSound={sound => { set({ sound }); if (sound) audio.sfx("right"); }} />
  );
}

function SignOut() {
  const app = useApp(), [busy, run] = useBusy();
  const leave = async () => { await signOut(app.auth, app.sync); toast("خرجت من الحساب. تقدّمك فاضل على الجهاز ده"); };
  return <Button variant="ghost" block icon="log-out" busy={busy} onClick={() => run(leave)}>خروج من الحساب</Button>;
}

export function ProfilePage() {
  const app = useApp(), state = useStore(app.progress, p => p.get()), saved = useStore(app.sync, s => savedLine(s.status(), s.lastSaved())), { user } = useAccount();
  useStore(app.push, p => p.state());
  useCelebrateOnOpen(true);
  useEffect(() => { if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView(); }, []);
  return (
    <AppShell tab="profile">
      <Page wide tab title="البروفايل">
        <div data-src={__FILE__} className={css.grid}>
          <div className={css.column}>
            <IdentityCard user={user} state={state} today={app.progress.today()} sync={saved} />
            {!user && <Nudge icon="cloud" action={{ text: "الدخول بحساب Google", run: app.signIn }}>سجّل عشان تقدّمك يتحفظ على أي جهاز. نقطك وكلماتك وغلطاتك هتتنقل لحسابك زي ما هي، ومفيش حاجة هتتمسح.</Nudge>}
            <Skills signedIn={Boolean(user)} />
            <Plan />
          </div>
          <div className={css.column}><Learning state={state} /><Choices state={state} />{user && <SignOut />}</div>
        </div>
      </Page>
    </AppShell>
  );
}
