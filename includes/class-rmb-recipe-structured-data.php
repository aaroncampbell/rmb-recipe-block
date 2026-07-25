<?php
/**
 * Server-side Recipe structured data.
 *
 * @package rmb-recipe-block
 */

defined( 'ABSPATH' ) || exit;

/**
 * Builds conservative Schema.org Recipe entities from saved blocks.
 */
final class RMB_Recipe_Structured_Data {
	/**
	 * Register front-end hooks.
	 *
	 * @return void
	 */
	public static function register_hooks(): void {
		add_action( 'wp_head', array( self::class, 'render' ), 30 );
	}

	/**
	 * Print Recipe JSON-LD for the current singular post.
	 *
	 * @return void
	 */
	public static function render(): void {
		if ( is_admin() || is_feed() || ! is_singular() ) {
			return;
		}

		$post = get_queried_object();
		if ( ! $post instanceof WP_Post || ! has_block( 'ryelle/recipe', $post ) ) {
			return;
		}

		/**
		 * Filters whether Recipe Block should emit structured data for a post.
		 *
		 * @param bool    $should_output Whether JSON-LD should be emitted.
		 * @param WP_Post $post          Current post.
		 */
		$should_output = apply_filters(
			'rmb_recipe_block_should_output_structured_data',
			! self::has_known_schema_provider(),
			$post
		);
		if ( ! $should_output ) {
			return;
		}

		$graph = self::build_graph( $post );
		if ( array() === $graph ) {
			return;
		}

		$payload = array(
			'@context' => 'https://schema.org',
			'@graph'   => $graph,
		);
		$json    = wp_json_encode(
			$payload,
			JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT
		);

		if ( false !== $json ) {
			// wp_json_encode() plus the JSON_HEX flags make this safe in a script element.
			echo '<script type="application/ld+json" class="rmb-recipe-structured-data">' . $json . '</script>' . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
		}
	}

	/**
	 * Build all Recipe entities for a post.
	 *
	 * @param WP_Post $post Source post.
	 * @return array<int, array<string, mixed>>
	 */
	public static function build_graph( WP_Post $post ): array {
		$recipe_blocks = self::find_blocks( array_values( parse_blocks( $post->post_content ) ), 'ryelle/recipe' );
		$graph         = array();
		$total         = count( $recipe_blocks );

		foreach ( $recipe_blocks as $index => $recipe_block ) {
			$entity = self::build_entity( $recipe_block, $post, $index, $total );
			if ( array() === $entity ) {
				continue;
			}

			/**
			 * Filters one generated Recipe entity.
			 *
			 * Return an empty array to omit the entity.
			 *
			 * @param array<string, mixed> $entity       Recipe entity.
			 * @param array<string, mixed> $recipe_block Parsed Recipe block.
			 * @param WP_Post              $post         Source post.
			 * @param int                  $index        Zero-based Recipe index.
			 */
			$entity = apply_filters(
				'rmb_recipe_block_structured_data_entity',
				$entity,
				$recipe_block,
				$post,
				$index
			);
			if ( is_array( $entity ) && array() !== $entity ) {
				$graph[] = $entity;
			}
		}

		/**
		 * Filters the complete structured-data graph.
		 *
		 * @param array<int, array<string, mixed>> $graph Recipe entities.
		 * @param WP_Post                          $post  Source post.
		 */
		$graph = apply_filters( 'rmb_recipe_block_structured_data_graph', $graph, $post );

		return is_array( $graph ) ? array_values( $graph ) : array();
	}

	/**
	 * Build one Recipe entity.
	 *
	 * @param array<string, mixed> $recipe_block Parsed block.
	 * @param WP_Post              $post         Source post.
	 * @param int                  $index        Zero-based Recipe index.
	 * @param int                  $total        Recipes in the post.
	 * @return array<string, mixed>
	 */
	private static function build_entity( array $recipe_block, WP_Post $post, int $index, int $total ): array {
		$name = self::direct_child_heading( $recipe_block );
		if ( '' === $name && 1 === $total ) {
			$name = self::plain_text( get_the_title( $post ) );
		}
		if ( '' === $name ) {
			return array();
		}

		$permalink = get_permalink( $post );
		$entity    = array(
			'@type' => 'Recipe',
			'name'  => $name,
		);

		if ( is_string( $permalink ) && self::is_http_url( $permalink ) ) {
			$entity['@id']              = $permalink . '#recipe-' . ( $index + 1 );
			$entity['mainEntityOfPage'] = $permalink;
		}

		$author = get_userdata( (int) $post->post_author );
		if ( $author instanceof WP_User && '' !== trim( $author->display_name ) ) {
			$entity['author'] = array(
				'@type' => 'Person',
				'name'  => self::plain_text( $author->display_name ),
			);
		}

		$date_published = get_post_time( DATE_W3C, true, $post );
		$date_modified  = get_post_modified_time( DATE_W3C, true, $post );
		if ( is_string( $date_published ) && '' !== $date_published ) {
			$entity['datePublished'] = $date_published;
		}
		if ( is_string( $date_modified ) && '' !== $date_modified ) {
			$entity['dateModified'] = $date_modified;
		}

		$image = self::extract_image( $recipe_block );
		if ( '' !== $image ) {
			$entity['image'] = $image;
		}

		$meta_blocks = self::find_blocks( $recipe_block['innerBlocks'], 'ryelle/recipe-meta' );
		if ( isset( $meta_blocks[0] ) ) {
			$serving = self::extract_meta_value( $meta_blocks[0], 'rmb-recipe__meta-item-serving' );
			$time    = self::extract_meta_value( $meta_blocks[0], 'rmb-recipe__meta-item-time' );
			if ( '' !== $serving ) {
				$entity['recipeYield'] = $serving;
			}
			$duration = self::normalize_duration( $time );
			if ( '' !== $duration ) {
				$entity['totalTime'] = $duration;
			}
		}

		$ingredient_sections = array();
		foreach ( self::find_blocks( $recipe_block['innerBlocks'], 'ryelle/recipe-ingredients' ) as $block ) {
			$items = self::extract_list_items( $block['innerHTML'] );
			if ( array() === $items ) {
				continue;
			}
			$ingredient_sections[] = array(
				'heading' => self::first_heading( $block ),
				'items'   => $items,
			);
		}

		$ingredients = array();
		$grouped     = count( $ingredient_sections ) > 1;
		foreach ( $ingredient_sections as $section ) {
			foreach ( $section['items'] as $item ) {
				$ingredients[] = $grouped && '' !== $section['heading']
					? $section['heading'] . ' — ' . $item
					: $item;
			}
		}
		if ( array() !== $ingredients ) {
			$entity['recipeIngredient'] = $ingredients;
		}

		$direction_sections = array();
		foreach ( self::find_blocks( $recipe_block['innerBlocks'], 'ryelle/recipe-directions' ) as $block ) {
			$steps = array_map(
				static fn( string $text ): array => array(
					'@type' => 'HowToStep',
					'text'  => $text,
				),
				self::extract_list_items( $block['innerHTML'] )
			);
			if ( array() !== $steps ) {
				$direction_sections[] = array(
					'heading' => self::first_heading( $block ),
					'steps'   => $steps,
				);
			}
		}

		if ( 1 === count( $direction_sections ) ) {
			$entity['recipeInstructions'] = $direction_sections[0]['steps'];
		} elseif ( count( $direction_sections ) > 1 ) {
			$entity['recipeInstructions'] = array_map(
				static fn( array $section ): array => array(
					'@type'           => 'HowToSection',
					'name'            => '' !== $section['heading'] ? $section['heading'] : __( 'Directions', 'rmb-recipe-block' ),
					'itemListElement' => $section['steps'],
				),
				$direction_sections
			);
		}

		return $entity;
	}

	/**
	 * Find blocks by name without descending into a matched Recipe block.
	 *
	 * @param array<int, array<string, mixed>> $blocks Parsed blocks.
	 * @param string                           $name   Block name.
	 * @return array<int, array<string, mixed>>
	 */
	private static function find_blocks( array $blocks, string $name ): array {
		$matches = array();
		foreach ( $blocks as $block ) {
			if ( $name === $block['blockName'] ) {
				$matches[] = $block;
				continue;
			}
			if ( 'ryelle/recipe' !== $block['blockName'] && ! empty( $block['innerBlocks'] ) ) {
				$matches = array_merge( $matches, self::find_blocks( $block['innerBlocks'], $name ) );
			}
		}
		return $matches;
	}

	/**
	 * Extract the direct recipe title heading.
	 *
	 * @param array<string, mixed> $block Recipe block.
	 * @return string
	 */
	private static function direct_child_heading( array $block ): string {
		foreach ( $block['innerBlocks'] as $child ) {
			if ( 'core/heading' === $child['blockName'] ) {
				return self::plain_text( $child['innerHTML'] );
			}
		}
		return '';
	}

	/**
	 * Extract the first heading within a section block.
	 *
	 * @param array<string, mixed> $block Section block.
	 * @return string
	 */
	private static function first_heading( array $block ): string {
		foreach ( $block['innerBlocks'] as $child ) {
			if ( 'core/heading' === $child['blockName'] ) {
				return self::plain_text( $child['innerHTML'] );
			}
		}
		return '';
	}

	/**
	 * Extract list item text while removing footnote markers.
	 *
	 * @param string $html Saved section markup.
	 * @return string[]
	 */
	private static function extract_list_items( string $html ): array {
		preg_match_all( '#<li(?:\s[^>]*)?>(.*?)</li>#is', $html, $matches );
		$items = array();
		foreach ( $matches[1] as $item_html ) {
			$item_html = preg_replace( '#<sup\b[^>]*(?:data-fn=|class=["\'][^"\']*\bfn\b)[^>]*>.*?</sup>#is', '', $item_html );
			$text      = self::plain_text( is_string( $item_html ) ? $item_html : '' );
			if ( '' !== $text ) {
				$items[] = $text;
			}
		}
		return $items;
	}

	/**
	 * Extract one metadata value from saved markup.
	 *
	 * @param array<string, mixed> $block      Metadata block.
	 * @param string               $item_class Metadata item class.
	 * @return string
	 */
	private static function extract_meta_value( array $block, string $item_class ): string {
		$pattern = '#<div\b[^>]*class=["\'][^"\']*\b' . preg_quote( $item_class, '#' ) . '\b[^"\']*["\'][^>]*>.*?<div\b[^>]*class=["\'][^"\']*\brmb-recipe__meta-item-value\b[^"\']*["\'][^>]*>(.*?)</div>.*?</div>#is';
		if ( 1 === preg_match( $pattern, $block['innerHTML'], $matches ) ) {
			return self::plain_text( $matches[1] );
		}
		return '';
	}

	/**
	 * Extract the first valid recipe image URL.
	 *
	 * @param array<string, mixed> $recipe_block Recipe block.
	 * @return string
	 */
	private static function extract_image( array $recipe_block ): string {
		$image_blocks = self::find_blocks( $recipe_block['innerBlocks'], 'core/image' );
		if ( ! isset( $image_blocks[0] ) ) {
			return '';
		}

		$image_block = $image_blocks[0];
		if ( ! empty( $image_block['attrs']['id'] ) ) {
			$url = wp_get_attachment_image_url( (int) $image_block['attrs']['id'], 'full' );
			if ( is_string( $url ) && self::is_http_url( $url ) ) {
				return $url;
			}
		}

		if ( 1 === preg_match( '#<img\b[^>]*\bsrc=["\']([^"\']+)["\']#i', $image_block['innerHTML'], $matches ) ) {
			$url = html_entity_decode( $matches[1], ENT_QUOTES | ENT_HTML5, 'UTF-8' );
			return self::is_http_url( $url ) ? $url : '';
		}

		return '';
	}

	/**
	 * Convert strict human durations or existing ISO 8601 values.
	 *
	 * @param string $value Human-entered time.
	 * @return string ISO 8601 duration, or an empty string.
	 */
	private static function normalize_duration( string $value ): string {
		$value = trim( wp_strip_all_tags( $value ) );
		if ( preg_match( '/^P(?=\d|T\d)(?:\d+D)?(?:T(?=\d)(?:\d+H)?(?:\d+M)?(?:\d+S)?)?$/i', $value ) ) {
			return strtoupper( $value );
		}

		if ( 1 !== preg_match( '/^(?:(\d+)\s*(?:hours?|hrs?|h))?(?:\s*(\d+)\s*(?:minutes?|mins?|m))?$/i', $value, $matches ) ) {
			return '';
		}

		$hours   = (int) ( $matches[1] ?? 0 );
		$minutes = (int) ( $matches[2] ?? 0 );
		if ( 0 === $hours && 0 === $minutes ) {
			return '';
		}

		$hours  += intdiv( $minutes, 60 );
		$minutes = $minutes % 60;
		return 'PT' . ( $hours > 0 ? $hours . 'H' : '' ) . ( $minutes > 0 ? $minutes . 'M' : '' );
	}

	/**
	 * Normalize visible text.
	 *
	 * @param string $value HTML or plain text.
	 * @return string
	 */
	private static function plain_text( string $value ): string {
		$value = html_entity_decode( wp_strip_all_tags( $value, true ), ENT_QUOTES | ENT_HTML5, 'UTF-8' );
		$value = preg_replace( '/\s+/u', ' ', $value );
		$value = preg_replace( '/\s+([.,;:!?])/u', '$1', is_string( $value ) ? $value : '' );
		return trim( is_string( $value ) ? $value : '' );
	}

	/**
	 * Check whether a URL uses HTTP(S) and has a host.
	 *
	 * @param string $url Candidate URL.
	 * @return bool
	 */
	private static function is_http_url( string $url ): bool {
		$parts = wp_parse_url( $url );
		return is_array( $parts )
			&& isset( $parts['scheme'], $parts['host'] )
			&& in_array( strtolower( $parts['scheme'] ), array( 'http', 'https' ), true );
	}

	/**
	 * Detect providers that commonly own Recipe schema output.
	 *
	 * @return bool
	 */
	private static function has_known_schema_provider(): bool {
		$providers = array(
			'defined:AIOSEO_VERSION'    => defined( 'AIOSEO_VERSION' ),
			'defined:WPSEO_VERSION'     => defined( 'WPSEO_VERSION' ),
			'defined:RANK_MATH_VERSION' => defined( 'RANK_MATH_VERSION' ),
			'defined:WPRM_VERSION'      => defined( 'WPRM_VERSION' ),
			'function:aioseo'           => function_exists( 'aioseo' ),
		);

		/**
		 * Filters detected structured-data providers.
		 *
		 * Set a provider value to true when it owns Recipe output.
		 *
		 * @param array<string, bool> $providers Detection results.
		 */
		$providers = apply_filters( 'rmb_recipe_block_structured_data_known_providers', $providers );

		return is_array( $providers ) && in_array( true, $providers, true );
	}
}
