// Layer rules (docs/ARCHITECTURE.md): pages -> features -> exercises/ui -> services -> schema.
// A lower layer never imports a higher one, and features never import each other.
/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    { name: "schema-is-pure", severity: "error", comment: "schema/ is shared with the server: zod only",
      from: { path: "^src/schema" }, to: { path: "^src/(?!schema)" } },
    { name: "services-below-ui", severity: "error", comment: "services/ know nothing about screens",
      from: { path: "^src/services" }, to: { path: "^src/(ui|exercises|features|pages)" } },
    { name: "ui-is-generic", severity: "error", comment: "ui/ is generic building blocks: no exercises, features or pages",
      from: { path: "^src/ui" }, to: { path: "^src/(exercises|features|pages)" } },
    { name: "exercises-below-features", severity: "error", comment: "an exercise type does not know where it is shown",
      from: { path: "^src/exercises" }, to: { path: "^src/(features|pages)" } },
    { name: "exercise-types-independent", severity: "error", comment: "one exercise type never imports another; share through exercises/_core",
      from: { path: "^src/exercises/([^_/][^/]*)/" }, to: { path: "^src/exercises/([^_/][^/]*)/", pathNot: "^src/exercises/$1/" } },
    { name: "features-independent", severity: "error", comment: "features never import each other; move shared code down a layer",
      from: { path: "^src/features/([^/]+)/" }, to: { path: "^src/features/([^/]+)/", pathNot: "^src/features/$1/" } },
    { name: "no-circular", severity: "error", from: {}, to: { circular: true } },
  ],
  options: { tsConfig: { fileName: "tsconfig.json" }, doNotFollow: { path: "node_modules" } },
};
