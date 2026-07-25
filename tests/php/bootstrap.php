<?php
/**
 * PHPUnit bootstrap with the small WordPress surface used by pure helpers.
 *
 * @package rmb-recipe-block
 */

define( 'ABSPATH', __DIR__ . '/' );

if ( ! function_exists( 'wp_strip_all_tags' ) ) {
	/**
	 * Test double for WordPress text stripping.
	 *
	 * @param string $text          Source HTML.
	 * @param bool   $remove_breaks Whether to remove line breaks.
	 * @return string
	 */
	function wp_strip_all_tags( string $text, bool $remove_breaks = false ): string {
		$text = strip_tags( $text ); // phpcs:ignore WordPress.WP.AlternativeFunctions.strip_tags_strip_tags -- Intentional isolated test double.
		return $remove_breaks ? preg_replace( '/[\r\n\t ]+/', ' ', $text ) : $text;
	}
}

if ( ! function_exists( 'wp_parse_url' ) ) {
	/**
	 * Test double for wp_parse_url().
	 *
	 * @param string $url URL.
	 * @return array<string, mixed>|false
	 */
	function wp_parse_url( string $url ): array|false {
		return parse_url( $url ); // phpcs:ignore WordPress.WP.AlternativeFunctions.parse_url_parse_url -- Intentional isolated test double.
	}
}

if ( ! function_exists( '__' ) ) {
	/**
	 * Test double for translation.
	 *
	 * @param string $text Source text.
	 * @return string
	 */
	function __( string $text ): string {
		return $text;
	}
}

require_once dirname( __DIR__, 2 ) . '/includes/class-rmb-recipe-structured-data.php';
