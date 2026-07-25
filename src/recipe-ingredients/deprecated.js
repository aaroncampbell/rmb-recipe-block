import { InnerBlocks, RichText } from '@wordpress/block-editor';
import { createBlock } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';

const currentAttributes = {
	ingredients: {
		type: 'string',
		source: 'html',
		selector: 'ul',
		multiline: 'li',
		default: '',
	},
	level: { type: 'number', default: 3 },
};

const version112 = {
	apiVersion: 1,
	attributes: currentAttributes,
	save( { attributes } ) {
		return (
			<div className="rmb-recipe-block__ingredients">
				<InnerBlocks.Content />
				<RichText.Content
					tagName="ul"
					value={ attributes.ingredients }
					multiline="li"
				/>
			</div>
		);
	},
};

const version100 = {
	apiVersion: 1,
	attributes: {
		...currentAttributes,
		title: {
			type: 'string',
			source: 'html',
			selector: '.rmb-recipe-block__ingredients-header',
			default: __( 'Ingredients', 'rmb-recipe-block' ),
		},
	},
	save( { attributes } ) {
		return (
			<div className="rmb-recipe-block__ingredients">
				<RichText.Content
					tagName={ `h${ attributes.level }` }
					className="rmb-recipe-block__ingredients-header"
					value={ attributes.title }
				/>
				<RichText.Content
					tagName="ul"
					value={ attributes.ingredients }
					multiline="li"
				/>
			</div>
		);
	},
	migrate( attributes ) {
		return [
			{ ingredients: attributes.ingredients },
			[
				createBlock( 'core/heading', {
					content: attributes.title,
					level: attributes.level,
				} ),
			],
		];
	},
};

export default [ version112, version100 ];
