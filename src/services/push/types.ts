// The daily reminder's contract, and the browser pieces it needs (given by app.ts; tests pass fakes).
export interface PushState {
  /** reminders are on for this device */
  on: boolean;
  /** minute of the day, or null = follows the learner's practice time */
  minute: number | null;
  /** this browser can show notifications */
  supported: boolean;
  /** blocked in the browser's settings */
  denied: boolean;
  /** iPhone: works only from the home-screen app */
  needsInstall: boolean;
  /** the browser offers to install the app */
  canInstall: boolean;
}

export type TestResult = "sent" | "slow_down" | "failed";

export interface Push {
  state(): PushState;
  subscribe(listener: () => void): () => void;
  /** asks for permission; call inside a tap */
  enable(): Promise<"on" | "denied" | "failed">;
  disable(): Promise<void>;
  setMinute(minute: number | null): Promise<boolean>;
  test(): Promise<TestResult>;
  install(): void;
}

export interface PushWin {
  supported: boolean;
  permission(): "granted" | "denied" | "default";
  ask(): Promise<"granted" | "denied" | "default">;
  needsInstall: boolean;
  timeZone(): string;
  /** registers the service worker */
  register(): Promise<void>;
  /** this browser's messaging token (Firebase) */
  token(): Promise<string>;
  dropToken(): Promise<void>;
  /** calls back with a function that opens the install window, or null once installed */
  onInstallOffer(fn: (open: (() => void) | null) => void): void;
}
