// The screen shown instead of a lesson or a unit that could not open, with the one useful action.
import { Button } from "../Button/Button";
import { LinkButton } from "../Button/LinkButton";
import { errorText, type OpenError } from "./errors";
import { Notice } from "./Notice";

interface Props { error: OpenError; what: string; proHref: string; back: { href: string; text: string }; onRetry: () => void; onSignIn: () => void }

export function OpenProblem({ error, what, proHref, back, onRetry, onSignIn }: Props) {
  const t = errorText(error, what);
  return (
    <Notice icon={t.icon} title={t.title} body={t.body}>
      {error === "offline" && <Button variant="primary" block icon="rotate-ccw" onClick={onRetry}>جرّب تاني</Button>}
      {error === "sign_in" && <Button variant="primary" block icon="cloud" onClick={onSignIn}>سجّل دخول</Button>}
      {error === "pro_required" && <LinkButton href={proHref} variant="primary" block icon="sparkles">اشترك في Pro</LinkButton>}
      <LinkButton href={back.href} block icon="house">{back.text}</LinkButton>
    </Notice>
  );
}
