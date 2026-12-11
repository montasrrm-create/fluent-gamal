// One type in the gallery: its name, then every fixture item (exercise) or the whole step (content).
import { useEffect, useState } from "preact/hooks";
import type { ComponentType } from "preact";
import type { AnyKind } from "@exercises/_core/kind";
import { VIEWS } from "@exercises/views.gen";
import { ItemPlayer } from "@exercises/_player/ItemPlayer";
import css from "./Gallery.module.css";

type AnyView = ComponentType<Record<string, unknown>>;

export function TypeSample({ kind, data }: { kind: AnyKind; data: unknown }) {
  const [View, setView] = useState<AnyView | null>(null);
  useEffect(() => { void VIEWS[kind.type]?.().then(m => setView(() => m.default as AnyView)); }, [kind.type]);

  const parsed = kind.schema.parse(data);
  const items = kind.role === "exercise" ? kind.items?.(parsed) ?? [] : [];
  return (
    <section data-src={__FILE__} data-type={kind.type} class={css.type}>
      <h2>{kind.name} <code>{kind.type}</code></h2>
      {View && kind.role === "exercise" && items.map((item, i) => (
        <ItemPlayer key={i} kind={kind} View={View} item={item} itemKey={String(i)} onResults={() => undefined} />
      ))}
      {View && kind.role === "content" && <View data={parsed} onDone={() => undefined} />}
    </section>
  );
}
