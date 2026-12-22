// Runs one async action at a time; `busy` while it runs (the control shows it and ignores taps).
import { useState } from "preact/hooks";

export function useBusy(): [boolean, (run: () => Promise<unknown>) => void] {
  const [busy, setBusy] = useState(false);
  return [busy, run => {
    if (busy) return;
    setBusy(true);
    void run().finally(() => setBusy(false));
  }];
}
