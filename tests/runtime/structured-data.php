<?php
/**
 * Runtime assertions for structured-data extraction.
 *
 * Run after import-fixtures.php with: wp eval-file /tests/runtime/structured-data.php
 *
 * @package rmb-recipe-block
 */

/**
 * Fetch a fixture post or fail.
 *
 * @param string $name Fixture basename.
 * @return WP_Post
 */
function rmb_structured_data_fixture( string $name ): WP_Post {
	$post = get_page_by_path( 'recipe-block-fixture-' . $name, OBJECT, 'post' );
	if ( ! $post instanceof WP_Post ) {
		throw new RuntimeException( 'Missing fixture: ' . $name );
	}
	return $post;
}

$grouped_graph = RMB_Recipe_Structured_Data::build_graph(
	rmb_structured_data_fixture( 'multiple-groups-footnotes' )
);
if ( 1 !== count( $grouped_graph ) ) {
	throw new RuntimeException( 'Expected one grouped Recipe entity.' );
}
$grouped = $grouped_graph[0];
if ( isset( $grouped['image'], $grouped['totalTime'] ) ) {
	throw new RuntimeException( 'Empty image and approximate time must be omitted.' );
}
if ( ! in_array( 'Filling — 2 teaspoons flour', $grouped['recipeIngredient'], true ) ) {
	throw new RuntimeException( 'Ingredient group heading or footnote cleanup failed.' );
}
if ( 'Bake until golden.' !== $grouped['recipeInstructions'][3]['text'] ) {
	throw new RuntimeException( 'Direction footnote cleanup failed.' );
}

$multiple_graph = RMB_Recipe_Structured_Data::build_graph(
	rmb_structured_data_fixture( 'two-recipes-one-post' )
);
if ( 2 !== count( $multiple_graph ) ) {
	throw new RuntimeException( 'Expected two Recipe entities.' );
}
if ( 'http://localhost:8791/wp-includes/images/blank.gif' !== $multiple_graph[0]['image'] ) {
	throw new RuntimeException( 'Valid nested image was not emitted.' );
}
if ( $multiple_graph[0]['name'] === $multiple_graph[1]['name'] ) {
	throw new RuntimeException( 'Multiple recipes lost their distinct titles.' );
}

$missing_image_graph = RMB_Recipe_Structured_Data::build_graph(
	rmb_structured_data_fixture( 'missing-image-long-text' )
);
if ( isset( $missing_image_graph[0]['image'], $missing_image_graph[0]['totalTime'] ) ) {
	throw new RuntimeException( 'Missing image and qualified free-form time must be omitted.' );
}

echo 'Structured-data runtime assertions passed.' . PHP_EOL;
