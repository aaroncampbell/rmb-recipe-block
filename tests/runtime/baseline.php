<?php
/**
 * Baseline parser, renderer, and registration probe.
 *
 * Run with: wp eval-file /tests/runtime/baseline.php
 *
 * @package rmb-recipe-block
 */

$fixture_paths = glob( '/tests/fixtures/*.html' );
$block_names   = array(
	'ryelle/recipe',
	'ryelle/recipe-meta',
	'ryelle/recipe-ingredients',
	'ryelle/recipe-directions',
);

if ( ! $fixture_paths ) {
	throw new RuntimeException( 'No legacy fixtures were mounted.' );
}

/**
 * Count named blocks recursively.
 *
 * @param array[] $blocks Parsed blocks.
 * @param string  $name   Block name.
 * @return int
 */
function rmb_baseline_count_blocks( array $blocks, string $name ): int {
	$count = 0;
	foreach ( $blocks as $block ) {
		if ( $block['blockName'] === $name ) {
			++$count;
		}
		$count += rmb_baseline_count_blocks( $block['innerBlocks'], $name );
	}
	return $count;
}

foreach ( $fixture_paths as $fixture_path ) {
	$content    = file_get_contents( $fixture_path );
	$blocks     = parse_blocks( $content );
	$serialized = serialize_blocks( $blocks );
	$rendered   = do_blocks( $content );

	if ( $serialized !== $content ) {
		throw new RuntimeException( basename( $fixture_path ) . ' did not round-trip exactly.' );
	}
	if ( '' === trim( wp_strip_all_tags( $rendered ) ) ) {
		throw new RuntimeException( basename( $fixture_path ) . ' rendered no readable text.' );
	}

	$counts = array();
	foreach ( $block_names as $block_name ) {
		$counts[ $block_name ] = rmb_baseline_count_blocks( $blocks, $block_name );
	}

	echo basename( $fixture_path ) . ': ' . wp_json_encode( $counts ) . PHP_EOL;
}

$registry = WP_Block_Type_Registry::get_instance();
foreach ( $block_names as $block_name ) {
	echo $block_name . ': ' . ( $registry->is_registered( $block_name ) ? 'server-registered' : 'client-only' ) . PHP_EOL;
}
