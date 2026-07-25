/* global it */
/**
 * External dependencies
 */
import fs from 'node:fs';
import path from 'node:path';

const blockSlugs = [
	'recipe',
	'recipe-meta',
	'recipe-ingredients',
	'recipe-directions',
];

describe( 'block metadata', () => {
	it.each( blockSlugs )( 'keeps the public contract for %s', ( slug ) => {
		const metadata = JSON.parse(
			fs.readFileSync(
				path.resolve( process.cwd(), 'src', slug, 'block.json' ),
				'utf8'
			)
		);

		expect( metadata.$schema ).toBe(
			'https://schemas.wp.org/trunk/block.json'
		);
		expect( metadata.apiVersion ).toBe( 3 );
		expect( metadata.name ).toBe( `ryelle/${ slug }` );
		expect( metadata.textdomain ).toBe( 'rmb-recipe-block' );
		expect( metadata.editorScript ).toBe( 'file:./index.js' );
	} );
} );
