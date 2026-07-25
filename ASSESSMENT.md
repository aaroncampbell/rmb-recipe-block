# Recipe Block modernization assessment

Date: 2026-07-24  
Scope: evidence gathered before broad implementation

## Executive finding

Recipe Block 1.1.2 can still activate and its static front-end content remains readable on WordPress 7.0.2 and PHP 8.5, but the published/installed architecture is not responsibly maintainable as-is. Its editor build does not build on Node 24, its locked JavaScript tree reports 79 advisories (including 6 critical and 39 high), three public blocks are registered only in JavaScript, and the old API/build configuration prevents a clean WordPress 7 editor integration.

The safest path is an in-place, no-bulk-migration release: preserve current saved markup as the canonical `save` output; freeze the existing older title-attribute deprecations with their original API semantics; register all four blocks from copied build-time `block.json` metadata; update all four blocks to API version 3; then add server-side structured data that reads the existing block tree without changing stored content.

## Evidence inventory

### Upstream

- Repository: <https://github.com/ryelle/rmb-recipe-block>
- `main` HEAD at assessment: `7a13884262e364bb5c252fc021f9c79c0a9f7df5` (2022-06-30).
- Branches include `main`, `stable`, `try/block-json`, and Renovate branches. `stable` points to `a663a32666bfb27835bee59aa96384d1a55dcf19` (1.1.1-era release history).
- Tags: `1.1.0`, `1.1.1`, `1.1.2`, and `v1.0.0`.
- Open work is automated dependency maintenance rather than a modernization: PRs #458–#480 propose Node 16/npm 8 and incremental dependency/action updates. Open issue #382 requests translations; #356 is Renovate's dependency dashboard.
- License metadata is consistently `GPL-2.0-or-later`; `readme.txt` says GPLv2 or later. The Material-derived plugin icon credit must remain in notices/readme material.

### Installed snapshot versus upstream

The installed snapshot and upstream `main` both identify as 1.1.2, but they are not source-identical:

- `README.md` and `readme.txt` match byte-for-byte.
- Installed `package.json` pins Node 14/npm 7 and `@wordpress/scripts` 17.1.0; upstream `main` pins Node 16/npm 8 and `@wordpress/scripts` 23.4.0.
- Installed PHP registers only `ryelle/recipe` and manually wires the editor script/style. Upstream `main` registers four metadata directories.
- Installed source uses Block API v1-era wrapper handling. Upstream `main` uses `useBlockProps`, API version 2 metadata, and therefore saves automatic `wp-block-ryelle-*` classes.
- The installed package includes built assets; upstream intentionally excludes `build/` from Git.
- The installed browser bundle's dependency file lists `lodash`, `wp-block-editor`, `wp-blocks`, `wp-components`, `wp-element`, `wp-i18n`, and `wp-polyfill`.

This difference matters: production content contains `wp-block-ryelle-*` wrapper classes. Although the installed source sets some class names manually, Block API v1's save filters also injected the standard wrapper classes; exact editor tests confirmed that these classes, not a classless wrapper, are the installed 1.1.2 contract.

### Production-content evidence

The read-only July 24, 2026 database snapshot contains 144 posts with Recipe content, 296 parent Recipe block delimiters, 296 metadata block delimiters, 318 ingredient block delimiters, and 296 direction block delimiters. Representative content includes:

- two Recipe blocks in one post;
- multiple ingredient groups with distinct headings;
- free-form serving, time, and difficulty text;
- footnote and emphasis markup nested inside list items;
- both an empty image block and no image block;
- long ingredients/directions and additional core blocks such as Notes.

Anonymized fixtures preserve those serialization patterns in `tests/fixtures/`. No private records or production credentials were copied.

## Baseline results

The exact installed 1.1.2 snapshot was copied into the isolated workspace and mounted read-only. On WordPress 7.0.2/PHP 8.5:

- activation succeeded;
- the home page returned HTTP 200;
- every fixture parsed, serialized byte-for-byte, and produced readable front-end output;
- `ryelle/recipe` was server-registered;
- `ryelle/recipe-meta`, `ryelle/recipe-ingredients`, and `ryelle/recipe-directions` were client-only;
- no plugin-originated PHP warning was observed during activation or fixture parsing.

Development baseline on Node 24.15/npm 11.12:

- `npm ci` completed with engine incompatibility warnings;
- `npm run build` failed in Webpack/OpenSSL hashing (`ERR_OSSL_EVP_UNSUPPORTED`);
- JavaScript lint reported eight Prettier errors;
- Stylelint could not parse SCSS because a syntax package/configuration was missing;
- `npm audit` reported 79 advisories: 15 low, 19 moderate, 39 high, and 6 critical;
- Composer install was blocked by missing Composer 2 `allow-plugins` policy;
- `composer audit --locked` reported no known advisories in the locked PHP packages.

The WordPress CLI image itself emits a PHP 8.5 deprecation from its vendored color library; this is tooling output, not plugin runtime output, and should be isolated/suppressed or resolved before treating log scans as a release gate.

## Saved-markup contracts

The public contract is block name plus parseable attributes plus the exact static save shapes used in posts.

### `ryelle/recipe`

- Accept all existing allowed inner blocks and arbitrary ordering.
- Preserve the parent `<div>` and `wp-block-ryelle-recipe` wrapper output across the Block API upgrade.
- Do not require an image, heading, metadata, ingredients, or directions to be present.

### `ryelle/recipe-meta`

- Preserve `difficulty`, `serving`, `time`, and all three `show*` booleans.
- Preserve the exact label/value structure and stable `rmb-recipe__*` classes; selectors derive attributes from it.
- Do not reinterpret free-form time as a duration or difficulty as a rating.
- Preserve the valid `null` save when every field is disabled.

### `ryelle/recipe-ingredients` and `ryelle/recipe-directions`

- Preserve the `ingredients`/`directions` HTML strings and `level` compatibility attribute.
- Preserve headings as InnerBlocks and list items as RichText multiline HTML; inline markup and footnotes must survive.
- Preserve list type (`ul` versus `ol`) and all stable `rmb-recipe-block__*` classes.
- Retain the older title-in-attribute deprecations and add wrapper deprecations where needed.

WordPress deprecations are not chained: each historical save shape must independently validate and include any required migration. Frozen save helpers should not import changeable implementation code. See the [WordPress block deprecation reference](https://developer.wordpress.org/block-editor/reference-guides/block-api/block-deprecation/).

## Compatibility and editor risks

- API version 2 blocks trigger iframe-migration warnings in current WordPress. WordPress 7.0 considers blocks present in post content when deciding iframe eligibility; API version 3 is the required target. See [Block API versions](https://developer.wordpress.org/block-editor/reference-guides/block-api/block-api-versions/).
- Merely changing `apiVersion` can alter wrapper behavior if save implementations are also refactored. Save output must be snapshot-tested before and after the metadata change.
- Server registration is incomplete in the installed release, so block discovery, REST exposure, asset loading, and metadata translation are inconsistent.
- Text domains are inconsistent (`recipe-block` in upstream JavaScript versus plugin header/metadata `rmb-recipe-block`), so strings can fail translation extraction/loading.
- Toggle labels in the metadata editor are raw English strings rather than translatable strings.
- A stale `Fragment` import and rule suppressions around hooks/prop types indicate old React-era patterns.
- Lodash is used only for a simple inner-block lookup and should be removed.
- The root stylesheet is editor-only source but is registered as shared front-end style; editor selectors reference obsolete `.editor-rich-text` markup.
- No e2e/editor console or accessibility coverage exists.

WordPress recommends `block.json` as the canonical PHP and JavaScript registration source, in part because only server-registered types are returned by the Block Type REST endpoint and metadata registration enables conditional assets. See [block metadata](https://developer.wordpress.org/block-editor/reference-guides/block-api/block-metadata/) and [`register_block_type()`](https://developer.wordpress.org/reference/functions/register_block_type/).

## Security, privacy, and accessibility findings

The current plugin has no state-changing endpoint, AJAX action, REST write, option write, or dynamic user input, so there is presently no missing capability/nonce boundary. Static RichText content is sanitized by normal WordPress post-content permissions. New PHP output, especially JSON-LD, must still use WordPress encoding/escaping and must not trust raw post fields.

Security problems are primarily supply-chain/tooling risk: the obsolete Node tree has 79 reported advisories and cannot be accepted as a release toolchain. These dependencies should be replaced and locked, not audit-suppressed.

Accessibility concerns:

- Inspector toggles need translated, explicit labels and regression coverage for accessible names.
- Empty metadata uses visual opacity only and can leave an editor-only message with weak contrast depending on theme/admin palette.
- Meta layout assumes equal flex columns and lacks robust wrapping for zoom, narrow viewports, and long localized strings.
- Recipe images in production sometimes have empty alt text. The plugin must not fabricate alt text; authoring guidance may be added, but media semantics remain a content responsibility.
- Heading levels are user/content controlled through nested heading blocks. The plugin should not silently rewrite them.
- Front-end content is readable without JavaScript, which must remain true.

## Structured-data feasibility

Accurate server-side JSON-LD is feasible without a content migration by parsing the existing block tree. The design must remain conservative:

- derive each Recipe entity only from one `ryelle/recipe` subtree;
- use the recipe's heading for `name`; use post title only as an explicit fallback if a filter permits it;
- omit `image` when the nested image is absent, empty, non-HTTP(S), or cannot be resolved;
- retain ingredient group headings as `HowToSection`-style grouping only where the target vocabulary supports it, while emitting the flattened visible list for `recipeIngredient` compatibility;
- preserve ordered directions as `HowToStep` and strip only presentation markup/footnote markers from text;
- emit time only when already valid ISO 8601 or when a strict, unambiguous parser can convert it; values such as “quick” must be omitted;
- never map difficulty because Google's Recipe model has no equivalent field;
- omit unavailable fields rather than guessing;
- suppress output when another provider has already declared a Recipe entity, with a filter to override/extend collision detection.

Google currently requires `name` and `image` for Recipe rich-result eligibility, recommends JSON-LD, accepts grouped instructions via `HowToSection`, and explicitly favors fewer accurate fields over speculative values. A valid Schema.org entity without an image may still be semantically useful but is not Google rich-result eligible. See [Google's Recipe structured-data documentation](https://developers.google.com/search/docs/appearance/structured-data/recipe) and [general structured-data guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies).

## Recommended upgrade sequence

1. Freeze the anonymized fixtures and saved-output snapshots; add parser/serializer and editor-validation tests for current production and the installed 1.1.2 save shape.
2. Replace the Node/PHP tooling with Node 24/npm 11-compatible, locked dependencies; make clean build/lint/static-analysis gates pass before changing behavior.
3. Make `block.json` the canonical metadata source, copy metadata and generated `.asset.php` files into `build/`, and server-register all four built metadata directories.
4. Normalize the text domain to `rmb-recipe-block`, remove obsolete imports/Lodash, and move all blocks to API version 3 while holding current save output constant.
5. Add frozen deprecations for every observed older wrapper/save shape and prove fixture validation/edit/save/reload behavior in WordPress 7.0.2.
6. Separate editor and shared styles; fix responsive meta layout and accessible editor labels; run automated accessibility checks.
7. Add a small, filterable PHP structured-data layer with strict extraction, collision suppression, and unit/integration tests. It must not alter block serialization.
8. Run stable and nightly activation/editor/front-end suites, scan browser/PHP logs, build a clean release ZIP, and only then propose incremental upstream pull requests.

WordPress 7.0 officially supports PHP 8.5 according to the [core compatibility matrix](https://make.wordpress.org/core/handbook/references/php-compatibility-and-wordpress-versions/); the isolated stable target is WordPress 7.0.2 because it is the current security release as of this assessment.
