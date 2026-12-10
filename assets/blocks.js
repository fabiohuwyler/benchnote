/**
 * Benchnote blocks in the editor: a live preview rendered by the server, plus settings.
 */
( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var __ = wp.i18n.__;
	var C = wp.components;
	var be = wp.blockEditor;
	var SSR = wp.serverSideRender;

	function preview( name ) {
		return function ( props ) {
			var postId = props.context && props.context.postId;
			return el(
				'div',
				be.useBlockProps( { className: 'benchnote-editor-preview' } ),
				el( SSR, {
					block: name,
					attributes: props.attributes,
					urlQueryArgs: postId ? { post_id: postId } : {},
					skipBlockSupportAttributes: true,
					EmptyResponsePlaceholder: function () {
						return el( 'div', { className: 'benchnote-hint' }, __( 'Nothing to show for this project yet.', 'benchnote' ) );
					},
				} )
			);
		};
	}

	function withSettings( name, settings ) {
		var Preview = preview( name );
		return function ( props ) {
			return el( Fragment, null, el( be.InspectorControls, null, el( C.PanelBody, { title: __( 'Settings', 'benchnote' ) }, settings( props ) ) ), el( Preview, props ) );
		};
	}

	var FIELDS = [
		[ 'period', __( 'Period', 'benchnote' ) ],
		[ 'status', __( 'Status', 'benchnote' ) ],
		[ 'role', __( 'Role', 'benchnote' ) ],
		[ 'tools', __( 'Tools', 'benchnote' ) ],
		[ 'links', __( 'Links', 'benchnote' ) ],
	];

	wp.blocks.registerBlockType( 'benchnote/period', { edit: preview( 'benchnote/period' ) } );
	wp.blocks.registerBlockType( 'benchnote/status', { edit: preview( 'benchnote/status' ) } );

	wp.blocks.registerBlockType( 'benchnote/facts', {
		edit: withSettings( 'benchnote/facts', function ( props ) {
			var fields = props.attributes.fields || [];
			return FIELDS.map( function ( field ) {
				return el( C.CheckboxControl, {
					key: field[ 0 ],
					__nextHasNoMarginBottom: true,
					label: field[ 1 ],
					checked: fields.indexOf( field[ 0 ] ) !== -1,
					onChange: function ( checked ) {
						var next = FIELDS.map( function ( f ) {
							return f[ 0 ];
						} ).filter( function ( key ) {
							return key === field[ 0 ] ? checked : fields.indexOf( key ) !== -1;
						} );
						props.setAttributes( { fields: next } );
					},
				} );
			} );
		} ),
	} );

	wp.blocks.registerBlockType( 'benchnote/log', {
		edit: withSettings( 'benchnote/log', function ( props ) {
			return el( C.ToggleControl, {
				__nextHasNoMarginBottom: true,
				label: __( 'Newest first', 'benchnote' ),
				checked: !! props.attributes.newestFirst,
				onChange: function ( value ) {
					props.setAttributes( { newestFirst: value } );
				},
			} );
		} ),
	} );

	wp.blocks.registerBlockType( 'benchnote/related', {
		edit: withSettings( 'benchnote/related', function ( props ) {
			return [
				el( C.TextControl, {
					key: 'heading',
					__nextHasNoMarginBottom: true,
					__next40pxDefaultSize: true,
					label: __( 'Heading', 'benchnote' ),
					placeholder: __( 'More projects', 'benchnote' ),
					value: props.attributes.heading,
					onChange: function ( value ) {
						props.setAttributes( { heading: value } );
					},
				} ),
				el( 'div', { key: 'gap', style: { height: '12px' } } ),
				el( C.RangeControl, {
					key: 'count',
					__nextHasNoMarginBottom: true,
					__next40pxDefaultSize: true,
					label: __( 'Number of projects', 'benchnote' ),
					min: 1,
					max: 6,
					value: props.attributes.count,
					onChange: function ( value ) {
						props.setAttributes( { count: value } );
					},
				} ),
				el( C.ToggleControl, {
					key: 'image',
					__nextHasNoMarginBottom: true,
					label: __( 'Show images', 'benchnote' ),
					checked: props.attributes.showImage !== false,
					onChange: function ( value ) {
						props.setAttributes( { showImage: value } );
					},
				} ),
			];
		} ),
	} );
}( window.wp ) );
