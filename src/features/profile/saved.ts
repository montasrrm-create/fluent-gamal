// «اتحفظ الساعة 5:07 م»: whether this account's progress is safe.
import type { SyncStatus } from "@services/contracts";
import type { SavedLine } from "./IdentityCard";

const clock = (d: Date) => `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")} ${d.getHours() < 12 ? "ص" : "م"}`;

export function savedLine(s: SyncStatus, at: number | null): SavedLine {
  if (s === "error") return { failed: true, text: "المزامنة واقفة، هنجرّب تاني لوحدنا" };
  return { failed: false, text: at !== null ? `اتحفظ الساعة ${clock(new Date(at))}` : "تقدّمك محفوظ على حسابك" };
}
