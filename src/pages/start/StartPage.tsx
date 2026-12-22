// The first visit: welcome → interests → the first lesson. ?step=interests changes the topics later (from the profile,
// or &to=home). The old ?step=test (the removed level test) goes home.
import { useEffect, useRef, useState } from "react";
import { Interests } from "@features/start/Interests";
import { Welcome } from "@features/start/Welcome";
import { HREF, stepHref } from "@services/path/links";
import { pathNext, type PathInput } from "@services/path/path";
import { editProfile, profileOf } from "@services/progress/profile";
import { FocusPage } from "@ui/FocusPage/FocusPage";
import { Page } from "@ui/Page/Page";
import { Skeleton } from "@ui/Skeleton/Skeleton";
import { useStore } from "@ui/hooks/useStore";
import { useApp } from "../_shared/app";
import { param } from "../_shared/mount";
import { usePath } from "../_shared/usePath";

const only = param("step"), backHome = param("to") === "home";

/** topics already saved (an account signed in here, or a visit left half way) → nothing to ask, go home */
function useAlreadyKnown(saving: { current: boolean }): void {
  const { progress } = useApp(), known = useStore(progress, p => profileOf(p.get()).interests.length > 0);
  useEffect(() => {
    if (!known || only || saving.current) return;
    progress.update(s => (profileOf(s).onboarded ? s : editProfile(s, { onb: 1 }, Date.now())));
    location.replace(HREF.home);
  }, [known]);
}

function Steps({ path }: { path: PathInput }) {
  const app = useApp(), alone = only === "interests", saving = useRef(false);
  const [asking, setAsking] = useState(alone);
  const account = useStore(app.auth, a => a.state());
  useAlreadyKnown(saving);
  const leave = () => { location.href = backHome ? HREF.home : HREF.profile; };
  const save = (interests: string[]) => {
    saving.current = true;
    app.progress.update(s => editProfile(s, { interests, onb: 1 }, Date.now()));
    if (alone) leave(); else location.href = stepHref(pathNext({ ...path, state: app.progress.get() }));
  };
  if (!asking) {
    return <Page><Welcome name={account.status === "signed-in" ? account.user.name || account.user.email : null} onGo={() => setAsking(true)} onSignIn={app.signIn} /></Page>;
  }
  return (
    <FocusPage closeLabel="رجوع" onClose={alone ? leave : () => setAsking(false)}>
      <Interests tracks={path.catalog.tracks} chosen={profileOf(path.state).interests} action={alone ? "احفظ" : "يلا أول درس"} onSave={save} />
    </FocusPage>
  );
}

export function StartPage() {
  const path = usePath();
  if (only === "test") { location.replace(HREF.home); return null; }
  return path ? <Steps path={path} /> : <Page><Skeleton /></Page>;
}
