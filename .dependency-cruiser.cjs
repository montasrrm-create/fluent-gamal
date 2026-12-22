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
    // ---- server/ (docs/ARCHITECTURE.md): controller -> service -> repository, modules talk only through index.ts ----
    { name: "server-modules-by-index", severity: "error", comment: "a module is used only through its index.ts",
      from: { path: "^server/modules/([^/]+)/" }, to: { path: "^server/modules/([^/]+)/(?!index\\.ts$)", pathNot: "^server/modules/$1/" } },
    { name: "server-outside-by-index", severity: "error", comment: "container and app use modules only through index.ts",
      from: { path: "^server/[^/]+\\.ts$" }, to: { path: "^server/modules/[^/]+/(?!index\\.ts$)" } },
    { name: "server-core-below-modules", severity: "error", comment: "core/ knows no business",
      from: { path: "^server/core" }, to: { path: "^server/(modules|container|app|platform)" } },
    { name: "server-database-in-repositories", severity: "error", comment: "only repositories (and the container that builds them) touch the database",
      from: { path: "^server/", pathNot: "\\.repository\\.ts$|^server/core/db/|^server/container\\.ts$" }, to: { path: "^server/core/db/" } },
    { name: "server-services-know-no-http-framework", severity: "error", comment: "business logic runs under any client and any host",
      from: { path: "^server/modules/.*(\\.service|\\.repository|\\.gateway)\\.ts$" }, to: { path: "hono\\.gen|\\.controller\\.ts$|core/http/context" } },
    { name: "server-controllers-use-services", severity: "error", comment: "a controller never reaches the database itself",
      from: { path: "\\.controller\\.ts$" }, to: { path: "\\.repository\\.ts$" } },
    { name: "clients-and-server-separate", severity: "error", comment: "the website is one client of the API: it never imports server code, nor the server its code",
      from: { path: "^(src|server)/", pathNot: "\\.test\\.ts$" }, to: { path: "^(src|server)/", pathNot: "^$1/" } },
    { name: "no-circular", severity: "error", from: {}, to: { circular: true } },
  ],
  options: { tsConfig: { fileName: "tsconfig.json" }, doNotFollow: { path: "node_modules" }, tsPreCompilationDeps: false },
};
