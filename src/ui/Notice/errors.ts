// Why something could not open, in words the learner understands. Shared by lessons and grammar units.
import type { IconName } from "../Icon/Icon";

export type OpenError = "not_found" | "offline" | "sign_in" | "pro_required" | "bad_data" | "invalid";

/** what: «الدرس ده» / «التمرين ده» */
export function errorText(error: OpenError, what: string): { icon: IconName; title: string; body: string } {
  switch (error) {
    case "not_found": return { icon: "search", title: `${what} مش موجود`, body: "يمكن اللينك قديم أو المحتوى اتشال." };
    case "offline": return { icon: "cloud", title: `مش قادرين نجيب ${what}`, body: "اتأكد من النت وجرّب تاني." };
    case "sign_in": return { icon: "lock", title: `${what} من خطة Pro`, body: "سجّل دخول الأول، وهنشوف خطتك." };
    case "pro_required": return { icon: "lock", title: `${what} من خطة Pro`, body: "اشترك في Pro عشان تفتح المحتوى الجديد. مسارك المجاني شغال عادي." };
    default: return { icon: "search", title: `${what} فيه مشكلة`, body: "سجّلنا المشكلة وهنصلّحها. جرّب حاجة تانية دلوقتي." };
  }
}
