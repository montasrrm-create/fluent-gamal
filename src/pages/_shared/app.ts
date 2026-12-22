// What every page component can reach: the services, and the few page-wide actions.
import { createContext } from "preact";
import { useContext } from "preact/hooks";
import type { Services } from "@services/app";

export interface App extends Services {
  /** open our sign-in sheet */
  signIn(): void;
  /** a calm moment (a lesson or a round is over): show what was earned */
  celebrate(): void;
}

export const AppContext = createContext<App | null>(null);

export function useApp(): App {
  const app = useContext(AppContext);
  if (!app) throw new Error("useApp outside mount()");
  return app;
}
