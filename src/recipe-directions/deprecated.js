import { InnerBlocks, RichText } from '@wordpress/block-editor';
import { createBlock } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';

const currentAttributes = {
	directions: {
		type: 'string',
		source: 'html',
		selector: 'ol',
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
			<div className="rmb-recipe-block__directions">
				<InnerBlocks.Content />
				<RichText.Content
					tagName="ol"
					value={ attributes.directions }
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
			selector: '.rmb-recipe-block__directions-header',
			default: __( 'Directions', 'rmb-recipe-block' ),
		},
	},
	save( { attributes } ) {
		return (
			<div className="rmb-recipe-block__directions">
				<RichText.Content
					tagName={ `h${ attributes.level }` }
					className="rmb-recipe-block__directions-header"
					value={ attributes.title }
				/>
				<RichText.Content
					tagName="ol"
					value={ attributes.directions }
					multiline="li"
				/>
			</div>
		);
	},
	migrate( attributes ) {
		return [
			{ directions: attributes.directions },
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
