import { RichText } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';

export const attributes = {
	difficulty: {
		type: 'string',
		source: 'html',
		selector:
			'.rmb-recipe__meta-item-difficulty .rmb-recipe__meta-item-value',
		default: '',
	},
	serving: {
		type: 'string',
		source: 'html',
		selector: '.rmb-recipe__meta-item-serving .rmb-recipe__meta-item-value',
		default: '',
	},
	showDifficulty: { type: 'boolean', default: true },
	showServing: { type: 'boolean', default: true },
	showTime: { type: 'boolean', default: true },
	time: {
		type: 'string',
		source: 'html',
		selector: '.rmb-recipe__meta-item-time .rmb-recipe__meta-item-value',
		default: '',
	},
};

export function LegacyMetaSave( { attributes: values } ) {
	const { difficulty, serving, showDifficulty, showServing, showTime, time } =
		values;

	if ( ! showDifficulty && ! showServing && ! showTime ) {
		return null;
	}

	return (
		<div className="rmb-recipe__meta-list">
			{ showServing && (
				<div className="rmb-recipe__meta-item rmb-recipe__meta-item-serving">
					<span className="rmb-recipe__meta-item-label">
						{ __( 'Serving Size:', 'rmb-recipe-block' ) }
					</span>
					<RichText.Content
						tagName="div"
						value={ serving }
						className="rmb-recipe__meta-item-value"
					/>
				</div>
			) }
			{ showTime && (
				<div className="rmb-recipe__meta-item rmb-recipe__meta-item-time">
					<span className="rmb-recipe__meta-item-label">
						{ __( 'Time:', 'rmb-recipe-block' ) }
					</span>
					<RichText.Content
						tagName="div"
						value={ time }
						className="rmb-recipe__meta-item-value"
					/>
				</div>
			) }
			{ showDifficulty && (
				<div className="rmb-recipe__meta-item rmb-recipe__meta-item-difficulty">
					<span className="rmb-recipe__meta-item-label">
						{ __( 'Difficulty:', 'rmb-recipe-block' ) }
					</span>
					<RichText.Content
						tagName="div"
						value={ difficulty }
						className="rmb-recipe__meta-item-value"
					/>
				</div>
			) }
		</div>
	);
}

export default [
	{
		apiVersion: 1,
		attributes,
		supports: { html: false },
		save: LegacyMetaSave,
	},
];
