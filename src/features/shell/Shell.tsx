// The frame of a browsing page: top bar, the page, tabs. Focus pages (a lesson, a round) do not use it.
import type { ReactNode } from "react";
import type { Auth } from "@services/contracts";
import type { Progress } from "@services/progress/progress";
import { TabBar, type Tab } from "./TabBar";
import { TopBar } from "./TopBar";
import css from "./Shell.module.css";

/** `waiting`: how much review has for this learner */
interface Props { progress: Progress; auth: Auth; tab: Tab; waiting: number; children: ReactNode }

export function Shell({ progress, auth, tab, waiting, children }: Props) {
  return (
    <div data-src={__FILE__} className={css.shell}>
      <TopBar progress={progress} auth={auth} />
      {children}
      <TabBar tab={tab} waiting={waiting} />
    </div>
  );
}
