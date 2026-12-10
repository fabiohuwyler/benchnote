/**
 * Benchnote: show the project period in the editor too, wherever a
 * Post Date block displays a project, so the editor matches the published page.
 */
( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var __ = wp.i18n.__;
	var sprintf = wp.i18n.sprintf;
	var config = window.benchnoteConfig || { postType: "benchnote_project" };

	function periodText( meta, date ) {
		var fallback = date ? new Date( date ).getFullYear() : new Date().getFullYear();
		var start = meta.benchnote_start || fallback;
		var end = meta.benchnote_end || 0;
		if ( meta.benchnote_ongoing ) {
			/* translators: %s: start year. */
			return sprintf( __( '%s – Ongoing', 'benchnote' ), start );
		}
		if ( end && end !== start ) {
			/* translators: 1: start year, 2: end year. */
			return sprintf( __( '%1$s – %2$s', 'benchnote' ), Math.min( start, end ), Math.max( start, end ) );
		}
		return String( start );
	}

	function PeriodDate( props ) {
		var context = props.context;
		var entity = wp.coreData.useEntityRecord( 'postType', context.postType, context.postId );
		var post = entity && ( entity.editedRecord || entity.record );
		var blockProps = wp.blockEditor.useBlockProps();

		if ( ! post || ! post.meta || ! ( 'benchnote_start' in post.meta ) ) {
			return el( props.BlockEdit, props.originalProps );
		}

		var time = el( 'time', { dateTime: post.date }, periodText( post.meta, post.date ) );
		return el(
			wp.element.Fragment,
			null,
			el(
				wp.blockEditor.InspectorControls,
				null,
				el(
					wp.components.PanelBody,
					{ title: __( 'Project period', 'benchnote' ) },
					el( 'p', null, __( 'Projects show their period instead of the date. Set it in the Period & status panel of each project.', 'benchnote' ) )
				)
			),
			el( 'div', blockProps, props.originalProps.attributes.isLink ? el( 'a', { href: '#post-date-pseudo-link', onClick: function ( e ) { e.preventDefault(); } }, time ) : time )
		);
	}

	var withPeriod = wp.compose.createHigherOrderComponent( function ( BlockEdit ) {
		return function ( props ) {
			var context = props.context || {};
			if (
				props.name !== 'core/post-date' ||
				( props.attributes && props.attributes.displayType === 'modified' ) ||
				! context.postId ||
				context.postType !== config.postType
			) {
				return el( BlockEdit, props );
			}
			return el( PeriodDate, { context: context, BlockEdit: BlockEdit, originalProps: props } );
		};
	}, 'withBenchnotePeriod' );

	wp.hooks.addFilter( 'editor.BlockEdit', 'benchnote/post-date', withPeriod );
}( window.wp ) );
