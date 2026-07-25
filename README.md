# Recipe Block for ChristensRecipes.com

Recipe Block for ChristensRecipes.com supplies four theme-agnostic WordPress blocks for readable recipe content and accurate Recipe JSON-LD:

- `ryelle/recipe`
- `ryelle/recipe-meta`
- `ryelle/recipe-ingredients`
- `ryelle/recipe-directions`

Version 2.0 preserves the serialized markup produced by 1.1.2. Existing posts require no migration.

## Requirements

- WordPress 7.0 or newer
- PHP 8.0 or newer (tested on PHP 8.5)
- Node.js 24 and npm 11 for development only

## Development

```powershell
npm ci
composer install
npm run ci
composer ci
```

The isolated stable and trunk environments are documented in [environment/README.md](environment/README.md). They use ports 8791 and 8792 and keep all disposable state in `.runtime/`.

Run the browser compatibility suite after bootstrapping stable WordPress:

```powershell
./environment/bootstrap.ps1 -Target stable
npx playwright install chromium
npm run test:e2e
```

Create the production ZIP with `npm run release`. It produces `christens-recipes-recipe-block-2.0.0.zip` with a matching `christens-recipes-recipe-block/` plugin directory. The ZIP contains only the plugin entry point, built block assets and dependency files, server-side code, WordPress readme, and third-party notices.

The legacy `ryelle/*` block names, `rmb-recipe-block` text domain, CSS classes, and structured-data filter names are intentionally retained as compatibility identifiers. The new distribution slug must not be active alongside the original `recipe-block` plugin because both register the same blocks.

See [ASSESSMENT.md](ASSESSMENT.md), [STRUCTURED-DATA.md](STRUCTURED-DATA.md), and [UPGRADE.md](UPGRADE.md) for the compatibility evidence and operational guidance.
