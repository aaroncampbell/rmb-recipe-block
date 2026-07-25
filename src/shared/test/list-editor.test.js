import { serializeListItems, splitListItems } from '../list-utils';

describe( 'legacy list attribute helpers', () => {
	test( 'preserves nested inline markup and footnotes', () => {
		const value =
			'<li><strong>1 cup</strong> flour</li><li>Mix <sup class="fn">1</sup></li>';
		expect( splitListItems( value ) ).toEqual( [
			'<strong>1 cup</strong> flour',
			'Mix <sup class="fn">1</sup>',
		] );
		expect( serializeListItems( splitListItems( value ) ) ).toBe( value );
	} );

	test( 'provides one editable item for an empty legacy value', () => {
		expect( splitListItems( '' ) ).toEqual( [ '' ] );
		expect( serializeListItems( [ '' ] ) ).toBe( '<li></li>' );
	} );
} );
