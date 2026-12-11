// Account actions that need more than one service, in the one order that loses nothing.
import type { Auth, Sync } from "./contracts";

/** send what is pending to the account first, then sign out; the progress stays on this device as a guest */
export async function signOut(auth: Auth, sync: Sync): Promise<void> {
  await sync.push();
  await auth.signOut();
}
