import { RichText } from '@wordpress/block-editor';
import { Button } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';

import { serializeListItems, splitListItems } from './list-utils';

/**
 * An accessible editor for the legacy HTML-string list attribute.
 *
 * @param {Object}   props             Component properties.
 * @param {string}   props.addLabel    Add-button label.
 * @param {string}   props.itemLabel   Singular item label.
 * @param {string}   props.listTag     The list element: ul or ol.
 * @param {Function} props.onChange    Attribute update callback.
 * @param {string}   props.placeholder RichText placeholder.
 * @param {string}   props.value       Serialized list-item markup.
 * @return {Element} List editor.
 */
export function LegacyListEditor( {
	addLabel,
	itemLabel,
	listTag: ListTag,
	onChange,
	placeholder,
	value,
} ) {
	const items = splitListItems( value );

	const updateItems = ( nextItems ) => {
		onChange( serializeListItems( nextItems ) );
	};

	return (
		<div className="rmb-recipe-list-editor">
			<ListTag className="rmb-recipe-list-editor__list">
				{ items.map( ( item, index ) => (
					<li className="rmb-recipe-list-editor__item" key={ index }>
						<RichText
							tagName="span"
							value={ item }
							placeholder={ placeholder }
							onChange={ ( nextValue ) => {
								const nextItems = [ ...items ];
								nextItems[ index ] = nextValue;
								updateItems( nextItems );
							} }
						/>
						<Button
							className="rmb-recipe-list-editor__remove"
							icon="remove"
							label={ sprintf(
								/* translators: 1: item type, 2: one-based item number. */
								__( 'Remove %1$s %2$d', 'rmb-recipe-block' ),
								itemLabel,
								index + 1
							) }
							showTooltip
							onClick={ () => {
								const nextItems = items.filter(
									( unused, itemIndex ) => itemIndex !== index
								);
								updateItems(
									nextItems.length ? nextItems : [ '' ]
								);
							} }
						/>
					</li>
				) ) }
			</ListTag>
			<Button
				variant="secondary"
				onClick={ () => updateItems( [ ...items, '' ] ) }
			>
				{ addLabel }
			</Button>
		</div>
	);
}
