<?php
/**
 * Structured-data helper tests.
 *
 * @package rmb-recipe-block
 */

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

/**
 * Tests conservative structured-data parsing.
 */
final class StructuredDataTest extends TestCase {
	/**
	 * Invoke a private static helper.
	 *
	 * @param string $method    Method name.
	 * @param mixed  ...$values Arguments.
	 * @return mixed
	 */
	private function invoke( string $method, mixed ...$values ): mixed {
		$reflection = new ReflectionMethod( RMB_Recipe_Structured_Data::class, $method );
		return $reflection->invoke( null, ...$values );
	}

	/**
	 * Duration cases.
	 *
	 * @return array<string, array{string, string}>
	 */
	public static function duration_provider(): array {
		return array(
			'ISO value'            => array( 'PT1H12M', 'PT1H12M' ),
			'hours and minutes'    => array( '1 hour 12 minutes', 'PT1H12M' ),
			'minutes roll up'      => array( '90 minutes', 'PT1H30M' ),
			'approximate'          => array( 'about 1 hour', '' ),
			'parenthetical caveat' => array( '1 hour (includes cooling)', '' ),
			'non-duration prose'   => array( 'quick', '' ),
		);
	}

	/**
	 * Strict durations are normalized and ambiguous values are omitted.
	 *
	 * @param string $source   Source value.
	 * @param string $expected Expected result.
	 * @return void
	 */
	#[DataProvider( 'duration_provider' )]
	public function test_duration_normalization( string $source, string $expected ): void {
		self::assertSame( $expected, $this->invoke( 'normalize_duration', $source ) );
	}

	/**
	 * Inline formatting is flattened and footnote markers are excluded.
	 *
	 * @return void
	 */
	public function test_list_item_extraction(): void {
		$html = '<ul><li><strong>1 cup</strong> flour &amp; oats</li><li>Mix well <sup data-fn="note" class="fn"><a href="#note">1</a></sup></li></ul>';
		self::assertSame(
			array( '1 cup flour & oats', 'Mix well' ),
			$this->invoke( 'extract_list_items', $html )
		);
	}

	/**
	 * Only absolute HTTP(S) image/canonical URLs are accepted.
	 *
	 * @return void
	 */
	public function test_http_url_validation(): void {
		self::assertTrue( $this->invoke( 'is_http_url', 'https://example.test/image.jpg' ) );
		self::assertTrue( $this->invoke( 'is_http_url', 'http://example.test/recipe' ) );
		self::assertFalse( $this->invoke( 'is_http_url', '/relative/image.jpg' ) );
		self::assertFalse( $this->invoke( 'is_http_url', 'javascript:alert(1)' ) );
	}
}
