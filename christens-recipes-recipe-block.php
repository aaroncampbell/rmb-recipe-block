<?php
/**
 * Plugin Name: Recipe Block for ChristensRecipes.com
 * Plugin URI: https://github.com/aaroncampbell/rmb-recipe-block
 * Description: Accessible recipe blocks maintained for ChristensRecipes.com.
 * Version: 2.0.0
 * Requires at least: 7.0
 * Requires PHP: 8.0
 * Author: Kelly Choyce-Dwan and contributors
 * Author URI: https://ryelle.codes
 * License: GPL-2.0-or-later
 * Text Domain: rmb-recipe-block
 *
 * @package rmb-recipe-block
 */

defined( 'ABSPATH' ) || exit;

define( 'RMB_RECIPE_VERSION', '2.0.0' );
define( 'RMB_RECIPE_PLUGIN_DIR', __DIR__ );

require_once RMB_RECIPE_PLUGIN_DIR . '/includes/class-rmb-recipe-structured-data.php';

/**
 * Register every public block from its built metadata.
 *
 * @return void
 */
function rmb_recipe_register_blocks(): void {
	$blocks = array(
		'recipe',
		'recipe-meta',
		'recipe-ingredients',
		'recipe-directions',
	);

	foreach ( $blocks as $block ) {
		$block_directory = RMB_RECIPE_PLUGIN_DIR . '/build/' . $block;
		if ( file_exists( $block_directory . '/block.json' ) ) {
			register_block_type( $block_directory );
		}
	}
}
add_action( 'init', 'rmb_recipe_register_blocks' );

RMB_Recipe_Structured_Data::register_hooks();
