import { InnerBlocks, RichText, useBlockProps } from '@wordpress/block-editor';
import { registerBlockType } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';

import { LegacyListEditor } from '../shared/list-editor';
import metadata from './block.json';
import deprecated from './deprecated';
import transforms from './transforms';

function Edit( { attributes, setAttributes } ) {
	const blockProps = useBlockProps( {
		className: 'rmb-recipe-block__directions',
	} );

	return (
		<div { ...blockProps }>
			<InnerBlocks
				template={ [
					[
						'core/heading',
						{
							content: __( 'Directions', 'rmb-recipe-block' ),
							level: 3,
						},
					],
				] }
				templateLock="all"
			/>
			<LegacyListEditor
				listTag="ol"
				value={ attributes.directions }
				onChange={ ( directions ) => setAttributes( { directions } ) }
				placeholder={ __( 'Add a direction…', 'rmb-recipe-block' ) }
				addLabel={ __( 'Add direction', 'rmb-recipe-block' ) }
				itemLabel={ __( 'direction', 'rmb-recipe-block' ) }
			/>
		</div>
	);
}

function Save( { attributes } ) {
	return (
		<div
			{ ...useBlockProps.save( {
				className: 'rmb-recipe-block__directions',
			} ) }
		>
			<InnerBlocks.Content />
			<RichText.Content
				tagName="ol"
				value={ attributes.directions }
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
