// The browsing frame with its services: the review tab's number counts only what is the learner's (scope), so it
// waits for the catalog rather than flash a bigger one.
import type { ReactNode } from "react";
import { Shell } from "@features/shell/Shell";
import type { Tab } from "@features/shell/TabBar";
import { reviewMistakes } from "@services/path/scope";
import { dueWords } from "@services/progress/srs";
import { useApp } from "./app";
import { usePath } from "./usePath";

export function AppShell({ tab, children }: { tab: Tab; children: ReactNode }) {
  const app = useApp(), path = usePath();
  const waiting = path ? dueWords(path.state, app.progress.today()).length + reviewMistakes(path).length : 0;
  return <Shell progress={app.progress} auth={app.auth} tab={tab} waiting={waiting}>{children}</Shell>;
}
