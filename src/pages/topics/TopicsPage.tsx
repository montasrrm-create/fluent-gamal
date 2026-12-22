// كل المواضيع: choose any lesson yourself. Home stays «one thing to do».
import { Shell } from "@features/shell/Shell";
import { TrackList } from "@features/topics/TrackList";
import { HREF } from "@services/path/links";
import type { PathInput } from "@services/path/path";
import { unitStars } from "@services/progress/gram";
import { Icon } from "@ui/Icon/Icon";
import { Page, Section } from "@ui/Page/Page";
import { RowLink } from "@ui/RowLink/RowLink";
import { Skeleton } from "@ui/Skeleton/Skeleton";
import { useApp } from "../_shared/app";
import { usePath } from "../_shared/usePath";

function GrammarRow({ path }: { path: PathInput }) {
  const units = path.catalog.grammar, stars = units.reduce((n, u) => n + unitStars(path.state, u.id, u.items ?? 0), 0);
  return (
    <RowLink href={HREF.grammar} start={<Icon name="dumbbell" />} title="مكتبة القواعد"
      hint={<><bdi>{units.length}</bdi> قاعدة · <bdi>{stars}</bdi> نجمة من <bdi>{units.length * 3}</bdi></>} />
  );
}

export function TopicsPage() {
  const app = useApp(), path = usePath();
  return (
    <Shell progress={app.progress} auth={app.auth} tab="profile">
      <Page wide title="كل المواضيع" back={{ href: HREF.profile, text: "البروفايل" }} intro="مسارك في الرئيسية بيختار لك لوحده. هنا تقدر تختار أي درس بنفسك.">
        {path ? <><GrammarRow path={path} /><Section title="المسارات"><TrackList path={path} /></Section></> : <Skeleton />}
      </Page>
    </Shell>
  );
}
