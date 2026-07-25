<?php
/**
 * Import the anonymized compatibility fixtures into the disposable test site.
 *
 * Run with: wp eval-file /tests/runtime/import-fixtures.php
 *
 * @package rmb-recipe-block
 */

$fixture_paths = glob( '/tests/fixtures/*.html' );
if ( ! $fixture_paths ) {
	throw new RuntimeException( 'No fixtures were mounted.' );
}

foreach ( $fixture_paths as $fixture_path ) {
	$slug     = 'recipe-block-fixture-' . basename( $fixture_path, '.html' );
	$existing = get_page_by_path( $slug, OBJECT, 'post' );
	$post     = array(
		'post_content' => wp_slash( file_get_contents( $fixture_path ) ),
		'post_name'    => $slug,
		'post_status'  => 'publish',
		'post_title'   => ucwords( str_replace( '-', ' ', basename( $fixture_path, '.html' ) ) ),
		'post_type'    => 'post',
	);

	if ( $existing instanceof WP_Post ) {
		$post['ID'] = $existing->ID;
	}

	$post_id = wp_insert_post( $post, true );
	if ( is_wp_error( $post_id ) ) {
		throw new RuntimeException( $post_id->get_error_message() );
	}

	echo $slug . ':' . $post_id . PHP_EOL;
}
