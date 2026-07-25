=== Recipe Block for ChristensRecipes.com ===
Contributors: ryelle
Stable tag: 2.0.0
Requires at least: 7.0
Tested up to: 7.0.2
Requires PHP: 8.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html
Tags: block, recipe, cooking, ingredients, schema

Accessible recipe blocks maintained for ChristensRecipes.com, with accurate Recipe structured data.

== Description ==

Recipe Block for ChristensRecipes.com provides a Recipe container plus Recipe Meta, Recipe Ingredients, and Recipe Directions blocks. Recipe content remains readable without front-end JavaScript.

Version 2.0 keeps the public block names, attributes, and saved markup used by version 1.1.2, so existing posts do not need a content migration. It adds filterable Recipe JSON-LD when sufficient real content exists and suppresses its graph when a known recipe/SEO provider is active.

== Installation ==

1. Back up the database and files and test the update on staging.
2. Deactivate the original Recipe Block plugin. Do not leave both packages active because they register the same block names.
3. Upload the release ZIP from Plugins > Add New > Upload Plugin.
4. Activate Recipe Block for ChristensRecipes.com and verify representative recipe posts in the editor and front end.

== Frequently Asked Questions ==

= Does this update migrate existing posts? =

No. Legacy markup is recognized in place and remains editable without a bulk migration.

= Does recipe content require JavaScript on the front end? =

No. The saved HTML is the readable source of truth. JSON-LD is rendered server-side.

== Changelog ==

= 2.0.0 =
* Rename the maintained distribution to Recipe Block for ChristensRecipes.com with the slug `christens-recipes-recipe-block`.
* Register all four blocks from Block API v3 metadata and generated asset files.
* Preserve the 1.1.2 saved-markup contract and legacy validation paths.
* Add accessible editor controls and responsive, theme-agnostic styles.
* Add filterable, collision-aware Recipe JSON-LD based only on stored content.
* Require WordPress 7.0 and PHP 8.0; verify compatibility on PHP 8.5.

= 1.1.2 =
* Update dependencies and compatibility with WordPress 5.8.
