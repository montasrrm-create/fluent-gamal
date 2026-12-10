// Every step type, checked the same way: its fixture is valid data and (for exercises) yields playable items.
// A new type folder is picked up here automatically.
import { KINDS } from "./kinds.gen";
import { FIXTURES } from "./fixtures.gen";
import { VIEWS } from "./views.gen";

describe.each(Object.entries(KINDS))("step type %s", (type, kind) => {
  test("folder name = kind.type", () => expect(kind.type).toBe(type));
  test("fixture passes the schema", () => {
    const r = kind.schema.safeParse(FIXTURES[type]);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  test("exercises split into at least one item; content has none", () => {
    if (kind.role === "exercise") expect(kind.items?.(kind.schema.parse(FIXTURES[type]) as never).length).toBeGreaterThan(0);
    else expect(kind.items).toBeUndefined();
  });
  test("has a View", () => expect(typeof VIEWS[type]).toBe("function"));
});
