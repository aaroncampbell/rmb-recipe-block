import { InnerBlocks, useBlockProps } from '@wordpress/block-editor';
import { registerBlockType } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';

import metadata from './block.json';
import deprecated from './deprecated';
import './editor.scss';
import './style.scss';

const BLOCKS_TEMPLATE = [
	[ 'core/image', {} ],
	[
		'core/heading',
		{ placeholder: __( 'Recipe Title', 'rmb-recipe-block' ) },
	],
	[ 'ryelle/recipe-meta' ],
	[ 'ryelle/recipe-ingredients' ],
	[ 'ryelle/recipe-directions' ],
];

const BLOCKS_ALLOWED = [
	'core/audio',
	'core/buttons',
	'core/cover',
	'core/gallery',
	'core/heading',
	'core/image',
	'core/list',
	'core/paragraph',
	'core/separator',
	'core/spacer',
	'core/table',
	'core/video',
	'ryelle/recipe-meta',
	'ryelle/recipe-ingredients',
	'ryelle/recipe-directions',
];

function Edit() {
	const blockProps = useBlockProps( { className: 'rmb-recipe-block' } );

	return (
		<div { ...blockProps }>
			<InnerBlocks
				template={ BLOCKS_TEMPLATE }
				templateLock={ false }
				allowedBlocks={ BLOCKS_ALLOWED }
			/>
		</div>
	);
}

function Save() {
	return (
		<div { ...useBlockProps.save() }>
			<InnerBlocks.Content />
		</div>
	);
}

registerBlockType( metadata, {
	deprecated,
	edit: Edit,
	save: Save,
} );
