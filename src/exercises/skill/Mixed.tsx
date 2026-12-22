// A short Arabic line (title, name) whose English runs are isolated: lang="en" dir="ltr" on each run.
import { englishRuns } from "./runs";

export function Mixed({ text }: { text: string }) {
  return (
    <>
      {englishRuns(text).map((r, i) => (r.en ? <span key={i} lang="en" dir="ltr">{r.text}</span> : r.text))}
    </>
  );
}
