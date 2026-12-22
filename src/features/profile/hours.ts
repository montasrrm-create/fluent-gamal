// An hour of the day as it is said in Egypt.
const PARTS = [{ from: 19, name: "بالليل" }, { from: 16, name: "العصر" }, { from: 12, name: "الضهر" }, { from: 0, name: "الصبح" }];

export const hourText = (h: number): string => `${h % 12 || 12} ${PARTS.find(p => h >= p.from)?.name ?? ""}`;
export const REMINDER_HOURS: number[] = Array.from({ length: 15 }, (_, i) => i + 8);
