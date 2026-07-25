import { InnerBlocks, RichText, useBlockProps } from '@wordpress/block-editor';
import { registerBlockType } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';

import { LegacyListEditor } from '../shared/list-editor';
import metadata from './block.json';
import deprecated from './deprecated';
import transforms from './transforms';

function Edit( { attributes, setAttributes } ) {
	const blockProps = useBlockProps( {
		className: 'rmb-recipe-block__ingredients',
	} );

	return (
		<div { ...blockProps }>
			<InnerBlocks
				template={ [
					[
						'core/heading',
						{
							content: __( 'Ingredients', 'rmb-recipe-block' ),
							level: 3,
						},
					],
				] }
				templateLock="all"
			/>
			<LegacyListEditor
				listTag="ul"
				value={ attributes.ingredients }
				onChange={ ( ingredients ) => setAttributes( { ingredients } ) }
				placeholder={ __( 'Add an ingredient…', 'rmb-recipe-block' ) }
				addLabel={ __( 'Add ingredient', 'rmb-recipe-block' ) }
				itemLabel={ __( 'ingredient', 'rmb-recipe-block' ) }
			/>
		</div>
	);
}

function Save( { attributes } ) {
	return (
		<div
			{ ...useBlockProps.save( {
				className: 'rmb-recipe-block__ingredients',
			} ) }
		>
			<InnerBlocks.Content />
			<RichText.Content
				tagName="ul"
				value={ attributes.ingredients }
				multiline="li"
			/>
		</div>
	);
}

registerBlockType( metadata, {
	deprecated,
	edit: Edit,
	save: Save,
	transforms,
} );
