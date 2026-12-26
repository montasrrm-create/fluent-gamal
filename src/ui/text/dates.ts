// A "YYYY-MM-DD" day as people write it: Arabic month names with Western digits, or English (the certificate). Pure.
const AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const parts = (day: string) => { const [y, m, d] = day.split("-").map(Number); return { y: y ?? 0, m: (m ?? 1) - 1, d: d ?? 1 }; };
/** "2026-12-26" → "26 ديسمبر 2026" */
export const arabicDate = (day: string): string => { const { y, m, d } = parts(day); return `${d} ${AR[m] ?? ""} ${y}`; };
/** "2026-12-26" → "December 26, 2026" */
export const englishDate = (day: string): string => { const { y, m, d } = parts(day); return `${EN[m] ?? ""} ${d}, ${y}`; };
