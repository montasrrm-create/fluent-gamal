// Around every page: the services, the device (sound, microphone), messages, celebrations and the sign-in sheet.
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { CapabilitiesProvider } from "@exercises/_core/capabilities";
import { CelebrationHost } from "@features/shell/CelebrationHost";
import { SignInSheet } from "@features/shell/SignInSheet";
import type { Services } from "@services/app";
import type { Progress } from "@services/progress/progress";
import { toast } from "@ui/Toast/toast";
import { Toasts } from "@ui/Toast/Toasts";
import { AppContext, type App } from "./app";
import { deviceFrom, roundsIn } from "./device";

/** any points earned, anywhere → a small «+10» */
function usePointToasts(progress: Progress): void {
  useEffect(() => {
    let xp = progress.get().xp, day = progress.get().goalHit;
    return progress.subscribe(s => {
      // a sync from another device can add hundreds at once: that is not something just earned
      if (s.xp > xp && s.xp - xp <= 60) toast(`+${s.xp - xp}`, "points");
      if (s.goalHit !== day && s.goalHit === progress.today()) toast("خلّصت هدف النهارده", "ok");
      xp = s.xp;
      day = s.goalHit;
    });
  }, []);
}

export function Frame({ services, children }: { services: Services; children: ReactNode }) {
  const [signIn, setSignIn] = useState(false), [moment, setMoment] = useState(0);
  const app = useMemo<App>(() => ({
    ...services,
    signIn: () => { if (services.auth.state().status !== "signed-in") setSignIn(true); },
    celebrate: () => setMoment(m => m + 1),
  }), []);
  const device = useMemo(() => deviceFrom(services.audio, services.speech, { rounds: roundsIn(services.store) }), []);
  usePointToasts(services.progress);
  return (
    <AppContext.Provider value={app}>
      <CapabilitiesProvider value={device}>
        {children}
        <Toasts />
        <CelebrationHost celebrations={services.celebrations} sound={n => services.audio.sfx(n)} moment={moment} />
        {signIn && <SignInSheet auth={services.auth} onClose={() => setSignIn(false)} />}
      </CapabilitiesProvider>
    </AppContext.Provider>
  );
}
