/**
 * Convert the legacy multiline RichText value into individual list items.
 *
 * @param {string} value Serialized list-item markup.
 * @return {string[]} List item inner HTML values.
 */
export function splitListItems( value ) {
	if ( ! value ) {
		return [ '' ];
	}

	const list = document.createElement( 'ul' );
	list.innerHTML = value;
	const items = Array.from( list.children )
		.filter( ( child ) => child.tagName === 'LI' )
		.map( ( child ) => child.innerHTML );

	return items.length ? items : [ value ];
}

/**
 * Convert individual list items back to the established block attribute shape.
 *
 * @param {string[]} items List item inner HTML values.
 * @return {string} Serialized list-item markup.
 */
export function serializeListItems( items ) {
	return items.map( ( item ) => `<li>${ item }</li>` ).join( '' );
}
