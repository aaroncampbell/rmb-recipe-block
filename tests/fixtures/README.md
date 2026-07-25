# Legacy block fixtures

These fixtures are anonymized from the July 24, 2026 production database snapshot. Names, URLs, media IDs, footnote IDs, and identifying prose were replaced, while block delimiters, attributes, whitespace patterns, nesting, inline markup, empty states, and saved wrapper classes were retained. They contain no user records, comments, credentials, or production-only metadata.

- `multiple-groups-footnotes.html`: metadata, an empty image block, two ingredient groups, inline emphasis and a footnote, and a long direction.
- `missing-image-long-text.html`: no image block, free-form metadata, two ingredient groups, notes, and long list items.
- `two-recipes-one-post.html`: two top-level Recipe blocks in one post, each with all three child block types.
- `installed-1.1.2-save.html`: synthetic output from the installed 1.1.2 source's older save functions, retained to test the historical classless parent wrapper and child wrappers without automatic block classes.

The production snapshot was queried read-only through a disposable MariaDB container whose bind-mounted data directory remained inside the modernization workspace. It was not connected to WordPress or any production service.
