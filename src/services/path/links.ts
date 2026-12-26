// The address of every page, in one place. "from=path" / "go=1" mark a step opened from the personal path: only those
// move the home page's «كمّل».
import type { PathStep } from "./path";

const q = encodeURIComponent;
export const HREF = {
  home: "index.html", review: "review.html", practice: "practice.html", topics: "topics.html", profile: "profile.html", start: "start.html", grammar: "grammar.html", read: "read.html", labs: "lab.html", certificate: "certificate.html",
  lesson: (id: string) => `lesson.html?id=${q(id)}`,
  unit: (id: string) => `grammar.html?u=${q(id)}`,
  article: (id: string) => `read.html?id=${q(id)}`,
  lab: (id: string) => `lab.html?id=${q(id)}`,
  type: (type: string) => `practice.html?type=${q(type)}`,
  pro: "profile.html#pro",
  /** choose topics, then come back home */
  interests: "start.html?step=interests&to=home",
} as const;

export const stepHref = (s: PathStep | null): string =>
  (!s ? HREF.home : s.kind === "lesson" ? `${HREF.lesson(s.id)}&from=path` : `${HREF.unit(s.id)}&go=1`);
