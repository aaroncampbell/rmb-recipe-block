# Upgrade and rollback guide

## Before production

1. Back up the WordPress database, `wp-content`, and the currently installed Recipe Block directory.
2. Restore a representative copy to staging running the same theme and companion plugins.
3. Confirm staging meets WordPress 7.0+ and PHP 8.0+ (PHP 8.5 is supported).
4. Install `recipe-block-2.0.0.zip`, then inspect recipes with multiple groups, rich inline direction text, long text, and missing images in both editor and front end.
5. Check page source for a single `Recipe` entity. If another provider owns Recipe schema, confirm this plugin suppresses its graph or use the documented filter.

## Production update

Use the normal WordPress plugin replacement flow during a low-traffic window. Clear page/object caches afterward and smoke-test editing, saving, and the public page. No database operation or block migration runs; serialized post content is left untouched.

## Rollback

Deactivate Recipe Block 2.0, restore the backed-up 1.1.2 plugin directory, and clear caches. Because 2.0 does not bulk-migrate content or write plugin-owned tables/options, restoring 1.1.2 is sufficient provided editors did not intentionally add content that only newer WordPress blocks can represent. Restore the database backup only if unrelated editorial changes must also be reversed.

Structured data is derived at render time, so rollback removes it without changing posts. See `STRUCTURED-DATA.md` for suppression and extension filters.
