# Recipe structured-data design

## Output model

Recipe Block for ChristensRecipes.com emits one server-rendered JSON-LD script on singular posts that contain at least one `ryelle/recipe` block. The script contains a Schema.org `@graph` with one `Recipe` entity per parent block, preserving multiple recipes in one post. No front-end JavaScript is required.

The implementation parses saved blocks on every singular page render. It does not add post meta, rewrite blocks, run a migration, or cache data outside normal page caches.

## Data mapping

| JSON-LD property | Source | Rule |
| --- | --- | --- |
| `@id` | Post permalink | `#recipe-N` is appended when the permalink is an absolute HTTP(S) URL. |
| `mainEntityOfPage` | Post permalink | Emitted only for an absolute HTTP(S) URL. |
| `name` | First direct `core/heading` child | Falls back to the post title only when the post contains exactly one Recipe block. An unnamed recipe in a multi-recipe post is omitted. |
| `author` | WordPress post author | Emitted as `Person` only when a non-empty display name exists. |
| `datePublished` | Post GMT publication date | ISO 8601/W3C value from WordPress. |
| `dateModified` | Post GMT modification date | ISO 8601/W3C value from WordPress. |
| `image` | First nested `core/image` | Prefers the full attachment URL, then the saved `<img src>`. Empty, relative, non-HTTP(S), and missing images are omitted. Alt text is not fabricated. |
| `recipeYield` | Visible Serving Size value | Plain visible text; empty values are omitted. |
| `totalTime` | Visible Time value | Existing ISO 8601 durations and strict combinations such as `1 hour 12 minutes` are accepted. Approximate, qualified, or arbitrary prose is omitted. The generic legacy field is never split into prep/cook time. |
| `recipeIngredient` | Each ingredients `<li>` | Visible text in document order. With multiple ingredient blocks, each item is prefixed `Group heading — ` so headings are not lost or mistaken for ingredients of another section. Inline formatting is flattened and footnote markers are removed. |
| `recipeInstructions` | Each directions `<li>` | Each item becomes a `HowToStep` in document order. Multiple Directions blocks become named `HowToSection` objects. Inline formatting is flattened and footnote markers are removed. |

The legacy Difficulty field is deliberately omitted: Schema.org/Google Recipe has no accurate equivalent. Post excerpts, categories, cuisines, keywords, nutrition, ratings, videos, and estimated values are also omitted because the four public blocks do not store reliable equivalents.

## Google rich-result eligibility

Google currently requires both `name` and `image` for Recipe rich-result eligibility. Recipe Block still emits an accurate Schema.org Recipe entity when an image is missing, but that entity is not eligible for Google's Recipe rich result until the author adds a valid dish image. This avoids inventing or substituting an unrelated image.

Google recommends `HowToStep` for unambiguous steps and `HowToSection` for multiple instruction sections. The implementation follows that shape. It does not include labels such as “Step 1” in step text.

References:

- [Google Recipe structured data](https://developers.google.com/search/docs/appearance/structured-data/recipe)
- [Google general structured-data guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)
- [Schema.org Recipe](https://schema.org/Recipe)

## Collision behavior

Output is suppressed by default when common schema owners are active: All in One SEO, Yoast SEO, Rank Math, or WP Recipe Maker. Provider detection is intentionally conservative because two Recipe entities for the same visible recipe can be contradictory even when both are syntactically valid.

Sites can integrate precisely through these filters:

- `rmb_recipe_block_should_output_structured_data` — final per-post on/off decision;
- `rmb_recipe_block_structured_data_known_providers` — extend or correct provider detection;
- `rmb_recipe_block_structured_data_entity` — alter or omit one entity;
- `rmb_recipe_block_structured_data_graph` — alter the complete graph.

If an SEO plugin is installed but is known not to output Recipe entities, a site may return `true` from `rmb_recipe_block_should_output_structured_data`. If another provider owns Recipe markup, returning `false` is the stable integration contract.

## Sanitization and encoding

Only parsed post content and WordPress-owned post/author fields are used. Markup is reduced to visible plain text; footnote superscripts are removed; whitespace is normalized; URLs must be absolute HTTP(S). JSON is produced with `wp_json_encode()` and all HTML-sensitive characters hex-escaped before insertion into `wp_head`.

No request data is accepted and no state is changed, so this feature introduces no capability, nonce, REST, AJAX, or option-write boundary.

## Validation performed

Automated unit/runtime coverage verifies:

- strict duration conversion and rejection of ambiguous prose;
- inline markup flattening and footnote removal;
- HTTP(S)-only URL handling;
- valid image extraction and missing/empty image omission;
- multiple Recipe entities in one post;
- distinct recipe names;
- multiple ingredient group headings;
- ordered instructions and long text;
- graph JSON encoding on WordPress 7.0.2/PHP 8.5.

Representative entities satisfy the documented Schema.org/Google property shapes. A live Google Rich Results Test cannot validate localhost; after staging deployment, run the public staging URL through Google's Rich Results Test and confirm that any image is crawlable, representative, and large enough. That staging check remains an operational release step rather than a reason to fabricate local validation.

## Unresolved product decisions

- The generic Time field is mapped to `totalTime` only for strict values. If future content needs separate prep/cook/total durations, add new optional fields without repurposing `time` and provide a backward-compatible UI/data migration.
- Prefixing ingredients with group headings is accurate and preserves grouping in a property that only accepts text, but sites may prefer a different presentation. Use the entity filter; do not silently drop headings.
- Collision detection cannot prove what an arbitrary plugin will print later in `wp_head`. The provider and final-decision filters are the durable coordination mechanism.
