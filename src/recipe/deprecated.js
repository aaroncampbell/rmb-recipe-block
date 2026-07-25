import { InnerBlocks } from '@wordpress/block-editor';

/**
 * Freeze Recipe 1.1.2's Block API v1 save semantics. The v1 save filter adds
 * the standard wrapper class even though the source passes an empty class.
 */
const version112 = {
	apiVersion: 1,
	supports: {
		align: [ 'wide', 'full' ],
	},
	save( { attributes } ) {
		return (
			<div
				className={
					attributes.align ? `align${ attributes.align }` : ''
				}
			>
				<InnerBlocks.Content />
			</div>
		);
	},
};

export default [ version112 ];
