// Loading a lab («تطبيق عملي») for its page.
import type { Content } from "@services/content/content";
import { readLab, type LabLoaded } from "./lab";

export async function loadLab(content: Content, id: string): Promise<LabLoaded> {
  const r = await content.lab(id);
  return r.ok ? readLab(r.body.data) : r;
}
