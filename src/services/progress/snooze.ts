// «مش دلوقتي» on the two gentle offers: hidden until a date, on every device.
import { localDate } from "./rules";
import type { State } from "./state";

export type Offer = "signIn" | "reminder";
const RULE = { signIn: { key: "nudgeOff", days: 7 }, reminder: { key: "remindOff", days: 3 } } as const;

export const snooze = (s: State, offer: Offer, now: number): State =>
  ({ ...s, [RULE[offer].key]: localDate(now + RULE[offer].days * 864e5) });

export function isSnoozed(s: State, offer: Offer, today: string): boolean {
  const until = s[RULE[offer].key];
  return typeof until === "string" && until > today;
}
