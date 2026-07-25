import {
	InspectorControls,
	RichText,
	useBlockProps,
} from '@wordpress/block-editor';
import { registerBlockType } from '@wordpress/blocks';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import metadata from './block.json';
import deprecated from './deprecated';

function Edit( { attributes, setAttributes } ) {
	const { difficulty, serving, showDifficulty, showServing, showTime, time } =
		attributes;
	const showingAny = showDifficulty || showServing || showTime;
	const blockProps = useBlockProps( {
		className: showingAny
			? 'rmb-recipe__meta-list'
			: 'rmb-recipe__meta-list rmb-recipe__meta-list-empty',
	} );

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Fields', 'rmb-recipe-block' ) }>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Show serving size', 'rmb-recipe-block' ) }
						checked={ showServing }
						onChange={ ( value ) =>
							setAttributes( { showServing: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Show time', 'rmb-recipe-block' ) }
						checked={ showTime }
						onChange={ ( value ) =>
							setAttributes( { showTime: value } )
						}
					/>
					<ToggleControl
						__nextHasNoMarginBottom
						label={ __( 'Show difficulty', 'rmb-recipe-block' ) }
						checked={ showDifficulty }
						onChange={ ( value ) =>
							setAttributes( { showDifficulty: value } )
						}
					/>
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps }>
				{ showingAny ? (
					<>
						{ showServing && (
							<div className="rmb-recipe__meta-item rmb-recipe__meta-item-serving">
								<span className="rmb-recipe__meta-item-label">
									{ __(
										'Serving Size:',
										'rmb-recipe-block'
									) }
								</span>
								<RichText
									placeholder={ __(
										'Write serving…',
										'rmb-recipe-block'
									) }
									className="rmb-recipe__meta-item-value"
									onChange={ ( value ) =>
										setAttributes( { serving: value } )
									}
									value={ serving }
								/>
							</div>
						) }
						{ showTime && (
							<div className="rmb-recipe__meta-item rmb-recipe__meta-item-time">
								<span className="rmb-recipe__meta-item-label">
									{ __( 'Time:', 'rmb-recipe-block' ) }
								</span>
								<RichText
									placeholder={ __(
										'Write time…',
										'rmb-recipe-block'
									) }
									className="rmb-recipe__meta-item-value"
									onChange={ ( value ) =>
										setAttributes( { time: value } )
									}
									value={ time }
								/>
							</div>
						) }
						{ showDifficulty && (
							<div className="rmb-recipe__meta-item rmb-recipe__meta-item-difficulty">
								<span className="rmb-recipe__meta-item-label">
									{ __( 'Difficulty:', 'rmb-recipe-block' ) }
								</span>
								<RichText
									placeholder={ __(
										'Write difficulty…',
										'rmb-recipe-block'
									) }
									className="rmb-recipe__meta-item-value"
									onChange={ ( value ) =>
										setAttributes( { difficulty: value } )
									}
									value={ difficulty }
								/>
							</div>
						) }
					</>
				) : (
					<em>
						{ __(
							'Nothing to show. Turn on a meta field, or remove this block.',
							'rmb-recipe-block'
						) }
					</em>
				) }
			</div>
		</>
	);
}

function Save( { attributes } ) {
	const { difficulty, serving, showDifficulty, showServing, showTime, time } =
		attributes;

	if ( ! showDifficulty && ! showServing && ! showTime ) {
		return null;
	}

	return (
		<div
			{ ...useBlockProps.save( { className: 'rmb-recipe__meta-list' } ) }
		>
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

registerBlockType( metadata, { deprecated, edit: Edit, save: Save } );
