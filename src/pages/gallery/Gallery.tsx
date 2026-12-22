// Lists every type from the registry; a new type folder appears here with no change to this file.
import { KINDS } from "@exercises/kinds.gen";
import { FIXTURES } from "@exercises/fixtures.gen";
import { TypeSample } from "./TypeSample";
import css from "./Gallery.module.css";

export function Gallery() {
  return (
    <main data-src={__FILE__} className={css.page}>
      <h1>المعرض: كل أنواع الأسئلة</h1>
      {Object.values(KINDS).map(kind => (
        <TypeSample key={kind.type} kind={kind} data={FIXTURES[kind.type]} />
      ))}
    </main>
  );
}
