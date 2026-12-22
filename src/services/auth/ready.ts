// Wait until the account is known (signed in or guest), or give up after `ms` and go on as we are.
import type { Auth } from "../contracts";

export function accountReady(auth: Auth, ms = 6000): Promise<void> {
  if (auth.state().status !== "loading") return Promise.resolve();
  return new Promise(resolve => {
    const done = () => { clearTimeout(timer); off(); resolve(); };
    const timer = setTimeout(done, ms);
    const off = auth.subscribe(s => { if (s.status !== "loading") done(); });
  });
}
