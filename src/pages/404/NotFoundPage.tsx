// Served by the host with status 404 for any unknown address; the error log reports it.
import { LinkButton } from "@ui/Button/LinkButton";
import { Notice } from "@ui/Notice/Notice";
import { Page } from "@ui/Page/Page";

export function NotFoundPage() {
  return (
    <Page>
      <Notice icon="search" title="الصفحة دي مش موجودة" body="يمكن اللينك قديم أو فيه حرف غلط. إحنا سجّلنا المشكلة عشان نصلّحها.">
        <LinkButton href="/" variant="primary" block icon="house">ارجع للرئيسية</LinkButton>
      </Notice>
    </Page>
  );
}
