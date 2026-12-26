// The certificate as a PDF file, made in the browser and downloaded at once (docs/decisions/0011): the same design as the
// printed sheet, real text in the app's own font (Readex Pro, Arabic and Latin), an Arabic name shaped and laid out right to left.
// pdf-lib and the font load only when the learner asks for the file.
import type { PDFFont as Font, PDFPage as Page } from "pdf-lib";
import { englishDate } from "@ui/text/dates";

export interface CertificateData { name: string; skills: { name: string; earned: string }[]; today: string }

type Lib = typeof import("pdf-lib");   // eslint-disable-line @typescript-eslint/consistent-type-imports -- the module loads on click only
interface Look { size: number; color: string; font?: Font; spacing?: number }

const W = 841.89, H = 595.28;                       // A4 landscape, in points
const BASE = 15.9;                                  // 5.6mm: the printed sheet's font size
const INK = "#1B1A33", INK2 = "#4A4866", INK3 = "#6A6680", LINE = "#C9C3AE", GOLD = "#E2B33A", GOLD_INK = "#9A7414", GOLD_SOFT = "#FFF6DA", PAPER = "#FFFDF6";
const ARABIC = /[\u0600-\u06ff\u0750-\u077f\ufb50-\ufdff\ufe70-\ufeff]/;

const rgb = (lib: Lib, hex: string) => lib.rgb(parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255);

/** a rounded rectangle as an SVG path, drawn from its top-left corner */
const rounded = (w: number, h: number, r: number) =>
  `M ${r} 0 H ${w - r} Q ${w} 0 ${w} ${r} V ${h - r} Q ${w} ${h} ${w - r} ${h} H ${r} Q 0 ${h} 0 ${h - r} V ${r} Q 0 0 ${r} 0 Z`;

/** a line in runs of one script each, in the order they are seen: an Arabic name reads from the right */
export function visualRuns(text: string): string[] {
  const runs: string[] = [];
  for (const ch of text) {
    const last = runs.at(-1), arabic = ARABIC.test(ch);
    if (last !== undefined && (ch === " " || ARABIC.test(last.trimEnd().at(-1) ?? " ") === arabic)) runs[runs.length - 1] = last + ch;
    else runs.push(ch);
  }
  const trimmed = runs.map(r => r.trim()).filter(Boolean);
  return ARABIC.test(text.match(/[A-Za-z\u0600-\u06ff]/)?.[0] ?? "a") ? trimmed.reverse() : trimmed;
}

class Pen {
  constructor(readonly lib: Lib, readonly page: Page, readonly regular: Font, readonly bold: Font) {}
  width(text: string, size: number, font = this.regular, spacing = 0) { return font.widthOfTextAtSize(text, size) + spacing * Math.max(0, [...text].length - 1); }
  /** one line centred on the page at the given baseline */
  centre(text: string, y: number, { size, color, font = this.regular, spacing = 0 }: Look) {
    const w = this.width(text, size, font, spacing);
    if (spacing) this.page.pushOperators(this.lib.setCharacterSpacing(spacing));
    this.page.drawText(text, { x: (W - w) / 2, y, size, font, color: rgb(this.lib, color) });
    if (spacing) this.page.pushOperators(this.lib.setCharacterSpacing(0));
    return w;
  }
  /** a name in any script, centred: each run drawn on its own, so an Arabic part reads right to left and a Latin part left to right */
  name(text: string, y: number, wanted: number) {
    const size = Math.min(wanted, wanted * (W * 0.8) / Math.max(1, this.width(text, wanted, this.bold)));   // a long name shrinks to fit
    const runs = visualRuns(text), gap = this.width(" ", size, this.bold);
    const widths = runs.map(r => this.width(r, size, this.bold)), total = widths.reduce((a, b) => a + b, 0) + gap * (runs.length - 1);
    let x = (W - total) / 2;
    runs.forEach((r, i) => { this.page.drawText(r, { x, y, size, font: this.bold, color: rgb(this.lib, INK) }); x += (widths[i] ?? 0) + gap; });
    return total;
  }
}

/** skill chips in centred rows, like the sheet; smaller when there are many, so the page stays one */
function chips(pen: Pen, skills: CertificateData["skills"], top: number): number {
  const scale = skills.length > 8 ? 0.7 : skills.length > 4 ? 0.85 : 1;
  const big = BASE * 1.15 * scale, small = BASE * 0.8 * scale, padX = BASE * scale, padY = BASE * 0.5 * scale;
  const gapX = BASE * (scale < 1 ? 0.7 : 1) * scale, gapY = BASE * (scale < 1 ? 0.4 : 0.6) * scale, maxRow = W * 0.78;
  const boxes = skills.map(k => {
    const label = `Earned ${englishDate(k.earned)}`;
    return { k, label, w: Math.max(pen.width(k.name, big, pen.bold), pen.width(label, small)) + padX * 2, h: big + small * 1.7 + padY * 2 };
  });
  const rows: (typeof boxes)[] = [];
  for (const b of boxes) {
    const row = rows.at(-1), used = row ? row.reduce((a, x) => a + x.w + gapX, 0) : Infinity;
    if (row && used + b.w <= maxRow) row.push(b); else rows.push([b]);
  }
  let y = top;
  for (const row of rows) {
    const h = Math.max(...row.map(b => b.h));
    let x = (W - (row.reduce((a, b) => a + b.w, 0) + gapX * (row.length - 1))) / 2;
    for (const b of row) {
      pen.page.drawSvgPath(rounded(b.w, h, BASE * 0.6 * scale), { x, y, color: rgb(pen.lib, GOLD_SOFT), borderColor: rgb(pen.lib, GOLD), borderWidth: 0.75 });
      const cx = x + b.w / 2;
      pen.page.drawText(b.k.name, { x: cx - pen.width(b.k.name, big, pen.bold) / 2, y: y - padY - big * 0.85, size: big, font: pen.bold, color: rgb(pen.lib, INK) });
      pen.page.drawText(b.label, { x: cx - pen.width(b.label, small) / 2, y: y - padY - big - small * 1.4, size: small, font: pen.regular, color: rgb(pen.lib, INK3) });
      x += b.w + gapX;
    }
    y -= h + gapY;
  }
  return top - y - gapY;
}

const bytes = (path: string) => fetch(path).then(r => { if (!r.ok) throw new Error(`${path}: ${r.status}`); return r.arrayBuffer(); });

/** the certificate's PDF bytes */
export async function certificatePdf(data: CertificateData): Promise<Uint8Array> {
  const [lib, { default: fontkit }, regular, bold, logo] = await Promise.all([
    import("pdf-lib"), import("@pdf-lib/fontkit"), bytes("/fonts/ReadexPro-400.ttf"), bytes("/fonts/ReadexPro-700.ttf"), bytes("/icons/fv-192.png")]);
  const doc = await lib.PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(`Certificate of Bit Skills — ${data.name}`);
  doc.setAuthor("FluentVibes");
  doc.setSubject(data.skills.map(k => k.name).join(", "));
  doc.setCreator("fluent-gamal.pages.dev");
  const page = doc.addPage([W, H]);
  const pen = new Pen(lib, page, await doc.embedFont(regular, { subset: true }), await doc.embedFont(bold, { subset: true }));
  const image = await doc.embedPng(logo);

  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: rgb(lib, PAPER) });
  const m = W * 0.032;
  page.drawSvgPath(rounded(W - 2 * m, H - 2 * m, BASE), { x: m, y: H - m, borderColor: rgb(lib, GOLD), borderWidth: 1.5 });

  // the content's heights first, so the whole block sits in the middle of the frame
  const brand = BASE * 1.3, kicker = BASE * 1.9, line = BASE, name = BASE * 2.6, about = BASE * 0.85, foot = BASE * 0.8;
  const probe = await lib.PDFDocument.create();   // measure the chips without drawing them
  probe.registerFontkit(fontkit);
  const probePen = new Pen(lib, probe.addPage([W, H]), await probe.embedFont(regular), await probe.embedFont(bold));
  const chipsH = chips(probePen, data.skills, H);
  const gap = BASE * 0.9;
  const blockH = brand * 1.6 + kicker + line + name * 1.5 + line + chipsH + about * 3 + foot + gap * 7;
  let y = H / 2 + blockH / 2;

  // brand: the project's logo and its name
  const logoSize = brand * 1.6, brandW = logoSize + BASE * 0.5 + pen.width("FluentVibes", brand, pen.bold);
  page.drawImage(image, { x: (W - brandW) / 2, y: y - logoSize, width: logoSize, height: logoSize });
  page.drawText("FluentVibes", { x: (W - brandW) / 2 + logoSize + BASE * 0.5, y: y - logoSize / 2 - brand * 0.35, size: brand, font: pen.bold, color: rgb(lib, INK) });
  y -= logoSize + gap;

  pen.centre("CERTIFICATE OF BIT SKILLS", y - kicker * 0.8, { size: kicker, color: GOLD_INK, font: pen.bold, spacing: kicker * 0.08 }); y -= kicker + gap;
  pen.centre("This certifies that", y - line * 0.8, { size: line, color: INK2 }); y -= line + gap;
  const nameW = pen.name(data.name, y - name * 0.85, name);
  y -= name * 1.35;
  page.drawLine({ start: { x: (W - nameW) / 2, y }, end: { x: (W + nameW) / 2, y }, thickness: 0.75, color: rgb(lib, LINE) });
  y -= gap;
  pen.centre("has earned the following Bit Skills in English:", y - line * 0.8, { size: line, color: INK2 }); y -= line + gap;
  y -= chips(pen, data.skills, y) + gap;
  pen.centre("FluentVibes teaches bit skills — small, real-world skills — and the English that comes with them:", y - about * 0.8, { size: about, color: INK2 });
  pen.centre("business, documentation, rap, AI and more.", y - about * 2.3, { size: about, color: INK2 }); y -= about * 3 + gap;
  const count = `${data.skills.length} Bit ${data.skills.length === 1 ? "Skill" : "Skills"}`;
  pen.centre(`Issued ${englishDate(data.today)}      ${count}      fluent-gamal.pages.dev`, y - foot * 0.8, { size: foot, color: INK3 });
  return doc.save();
}

/** a file name a CV folder can keep: FluentVibes-Certificate-Gamal-Ahmed.pdf */
export const fileName = (name: string) => `FluentVibes-Certificate${name.trim() ? "-" + name.trim().replace(/[\\/:*?"<>|]+/g, "").replace(/\s+/g, "-") : ""}.pdf`;

/** makes the file and downloads it */
export async function downloadCertificate(data: CertificateData): Promise<void> {
  const blob = new Blob([await certificatePdf(data) as BlobPart], { type: "application/pdf" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: fileName(data.name) });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30_000);
}
