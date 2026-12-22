// How a subscription is said in Arabic, and the ready WhatsApp message.
const WHATSAPP = "https://wa.me/201024531452?text=";
const STATUS: Record<string, string> = { active: "شغال", ended: "خلص", upcoming: "هيبدأ بعدين", revoked: "اتلغى" };

export function dayText(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
}
export const monthsText = (n: number): string => (n === 1 ? "شهر" : n === 2 ? "شهرين" : `${n} ${n <= 10 ? "شهور" : "شهر"}`);
export const statusText = (s: string): string => STATUS[s] ?? s;
export const whatsappLink = (email: string): string =>
  WHATSAPP + encodeURIComponent(`أهلًا، عايز أشترك في FluentVibes Pro.\nالإيميل بتاعي: ${email}`);
