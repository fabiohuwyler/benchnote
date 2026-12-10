/**
 * Benchnote: the project panels in the post settings.
 */
( function ( wp ) {
	'use strict';

	var el = wp.element.createElement;
	var Fragment = wp.element.Fragment;
	var useState = wp.element.useState;
	var useEffect = wp.element.useEffect;
	var __ = wp.i18n.__;
	var sprintf = wp.i18n.sprintf;
	var useSelect = wp.data.useSelect;
	var useEntityProp = wp.coreData.useEntityProp;
	var C = wp.components;
	var Panel = ( wp.editor && wp.editor.PluginDocumentSettingPanel ) || wp.editPost.PluginDocumentSettingPanel;
	var config = window.benchnoteConfig || { statuses: {} };
	var common = { __nextHasNoMarginBottom: true, __next40pxDefaultSize: true };

	function toYear( value ) {
		var year = parseInt( value, 10 );
		return year >= 1900 && year <= 2200 ? year : 0;
	}

	function periodText( meta, fallback ) {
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

	function Gap() {
		return el( 'div', { style: { height: '12px' } } );
	}

	/** A year input that keeps half-typed years and saves once there are four digits. */
	function YearField( props ) {
		var stored = props.value ? String( props.value ) : '';
		var state = useState( stored );
		var draft = state[ 0 ];
		var setDraft = state[ 1 ];

		useEffect( function () {
			if ( toYear( draft ) !== ( props.value || 0 ) && ( draft === '' || toYear( draft ) ) ) {
				setDraft( stored );
			}
		}, [ stored ] );

		return el( C.TextControl, Object.assign( {}, common, {
			type: 'text',
			inputMode: 'numeric',
			maxLength: 4,
			autoComplete: 'off',
			label: props.label,
			help: props.help,
			placeholder: props.placeholder,
			value: draft,
			onChange: function ( value ) {
				var digits = String( value ).replace( /[^0-9]/g, '' ).slice( 0, 4 );
				setDraft( digits );
				if ( digits === '' ) {
					props.onChange( 0 );
				} else if ( toYear( digits ) ) {
					props.onChange( toYear( digits ) );
				}
			},
			onBlur: function () {
				if ( draft !== '' && ! toYear( draft ) ) {
					setDraft( stored );
				}
			},
		} ) );
	}

	/** Small icon buttons for a row in a list. */
	function RowActions( props ) {
		return el(
			'div',
			{ className: 'benchnote-row-actions' },
			props.onUp ? el( C.Button, { icon: 'arrow-up-alt2', label: __( 'Move up', 'benchnote' ), size: 'small', onClick: props.onUp } ) : null,
			props.onDown ? el( C.Button, { icon: 'arrow-down-alt2', label: __( 'Move down', 'benchnote' ), size: 'small', onClick: props.onDown } ) : null,
			el( C.Button, { icon: 'trash', label: props.removeLabel, size: 'small', isDestructive: true, onClick: props.onRemove } )
		);
	}

	function move( list, from, to ) {
		var copy = list.slice();
		var item = copy.splice( from, 1 )[ 0 ];
		copy.splice( to, 0, item );
		return copy;
	}

	function ProjectPanels() {
		var post = useSelect( function ( select ) {
			var editor = select( 'core/editor' );
			return { type: editor.getCurrentPostType(), id: editor.getCurrentPostId(), date: editor.getEditedPostAttribute( 'date' ) };
		}, [] );
		var entity = useEntityProp( 'postType', post.type, 'meta' );
		var meta = entity[ 0 ] || {};
		var setMeta = entity[ 1 ];

		var projects = useSelect( function ( select ) {
			return select( 'core' ).getEntityRecords( 'postType', config.postType, { per_page: 100, exclude: [ post.id ], _fields: 'id,title', status: 'publish,draft,private' } ) || [];
		}, [ post.id ] );

		if ( ! ( 'benchnote_start' in meta ) ) {
			return null;
		}

		function update( changes ) {
			setMeta( Object.assign( {}, meta, changes ) );
		}

		var fallback = post.date ? new Date( post.date ).getFullYear() : new Date().getFullYear();
		var links = Array.isArray( meta.benchnote_links ) ? meta.benchnote_links : [];
		var log = Array.isArray( meta.benchnote_log ) ? meta.benchnote_log : [];
		var related = Array.isArray( meta.benchnote_related ) ? meta.benchnote_related : [];
		var mode = meta.benchnote_related_mode || 'auto';

		var statusOptions = [ { label: __( 'No status', 'benchnote' ), value: '' } ].concat(
			Object.keys( config.statuses ).map( function ( slug ) {
				return { label: config.statuses[ slug ], value: slug };
			} )
		);

		function titleOf( p ) {
			return ( p.title && ( p.title.rendered || p.title.raw ) ) || sprintf( /* translators: %d: project ID. */ __( 'Project %d', 'benchnote' ), p.id );
		}
		var titleById = {};
		var idByTitle = {};
		projects.forEach( function ( p ) {
			var t = titleOf( p ).replace( /<[^>]+>/g, '' );
			titleById[ p.id ] = t;
			if ( ! idByTitle[ t ] ) {
				idByTitle[ t ] = p.id;
			}
		} );

		return el(
			Fragment,
			null,

			// Period & status.
			el(
				Panel,
				{ name: 'benchnote-period', title: __( 'Period & status', 'benchnote' ), className: 'benchnote-panel' },
				el( YearField, {
					label: __( 'Start year', 'benchnote' ),
					placeholder: String( fallback ),
					help: meta.benchnote_start ? null : __( 'Empty: the year the project was published.', 'benchnote' ),
					value: meta.benchnote_start,
					onChange: function ( year ) {
						update( { benchnote_start: year } );
					},
				} ),
				el( Gap ),
				el( C.ToggleControl, {
					__nextHasNoMarginBottom: true,
					label: __( 'Ongoing', 'benchnote' ),
					checked: !! meta.benchnote_ongoing,
					onChange: function ( value ) {
						update( { benchnote_ongoing: !! value } );
					},
				} ),
				meta.benchnote_ongoing ? null : el( Gap ),
				meta.benchnote_ongoing
					? null
					: el( YearField, {
							label: __( 'End year', 'benchnote' ),
							help: __( 'Leave empty for a single year.', 'benchnote' ),
							value: meta.benchnote_end,
							onChange: function ( year ) {
								update( { benchnote_end: year } );
							},
					  } ),
				el( C.PanelRow, { className: 'benchnote-preview' }, el( 'span', null, __( 'Shown as', 'benchnote' ) ), el( 'strong', null, periodText( meta, fallback ) ) ),
				el( Gap ),
				el( C.SelectControl, Object.assign( {}, common, {
					label: __( 'Status', 'benchnote' ),
					value: meta.benchnote_status || '',
					options: statusOptions,
					onChange: function ( value ) {
						update( { benchnote_status: value } );
					},
				} ) )
			),

			// Details.
			el(
				Panel,
				{ name: 'benchnote-details', title: __( 'Details', 'benchnote' ), className: 'benchnote-panel' },
				el( C.TextControl, Object.assign( {}, common, {
					label: __( 'Role', 'benchnote' ),
					placeholder: __( 'Idea, design and code', 'benchnote' ),
					value: meta.benchnote_role || '',
					onChange: function ( value ) {
						update( { benchnote_role: value } );
					},
				} ) ),
				el( Gap ),
				el( C.TextControl, Object.assign( {}, common, {
					label: __( 'Tools', 'benchnote' ),
					placeholder: __( 'WordPress, PHP, Figma', 'benchnote' ),
					value: meta.benchnote_tools || '',
					onChange: function ( value ) {
						update( { benchnote_tools: value } );
					},
				} ) ),
				el( Gap ),
				el( 'p', { className: 'benchnote-label' }, __( 'Links', 'benchnote' ) ),
				links.map( function ( link, index ) {
					function set( key, value ) {
						var copy = links.slice();
						copy[ index ] = Object.assign( {}, link );
						copy[ index ][ key ] = value;
						update( { benchnote_links: copy } );
					}
					return el(
						'div',
						{ key: index, className: 'benchnote-row' },
						el( C.TextControl, Object.assign( {}, common, { label: __( 'Label', 'benchnote' ), placeholder: __( 'See it live', 'benchnote' ), value: link.label || '', onChange: function ( v ) {
							set( 'label', v );
						} } ) ),
						el( C.TextControl, Object.assign( {}, common, { label: __( 'Address', 'benchnote' ), type: 'url', placeholder: 'https://', value: link.url || '', onChange: function ( v ) {
							set( 'url', v );
						} } ) ),
						el( RowActions, {
							removeLabel: __( 'Remove link', 'benchnote' ),
							onRemove: function () {
								update( { benchnote_links: links.filter( function ( l, i ) {
									return i !== index;
								} ) } );
							},
						} )
					);
				} ),
				el( C.Button, { variant: 'secondary', size: 'compact', onClick: function () {
					update( { benchnote_links: links.concat( [ { label: '', url: '' } ] ) } );
				} }, __( 'Add link', 'benchnote' ) )
			),

			// Project log.
			el(
				Panel,
				{ name: 'benchnote-log', title: __( 'Project log', 'benchnote' ), className: 'benchnote-panel' },
				el( 'p', { className: 'benchnote-help' }, __( 'How the project evolved, oldest first. Shown with the Project log block.', 'benchnote' ) ),
				log.map( function ( entry, index ) {
					function set( key, value ) {
						var copy = log.slice();
						copy[ index ] = Object.assign( {}, entry );
						copy[ index ][ key ] = value;
						update( { benchnote_log: copy } );
					}
					return el(
						'div',
						{ key: index, className: 'benchnote-row' },
						el( C.TextControl, Object.assign( {}, common, { label: __( 'When', 'benchnote' ), placeholder: __( 'March 2025', 'benchnote' ), value: entry.date || '', onChange: function ( v ) {
							set( 'date', v );
						} } ) ),
						el( C.TextControl, Object.assign( {}, common, { label: __( 'What happened', 'benchnote' ), value: entry.title || '', onChange: function ( v ) {
							set( 'title', v );
						} } ) ),
						el( C.TextareaControl, { __nextHasNoMarginBottom: true, label: __( 'Notes', 'benchnote' ), rows: 3, value: entry.text || '', onChange: function ( v ) {
							set( 'text', v );
						} } ),
						el( RowActions, {
							removeLabel: __( 'Remove entry', 'benchnote' ),
							onUp: index > 0 ? function () {
								update( { benchnote_log: move( log, index, index - 1 ) } );
							} : null,
							onDown: index < log.length - 1 ? function () {
								update( { benchnote_log: move( log, index, index + 1 ) } );
							} : null,
							onRemove: function () {
								update( { benchnote_log: log.filter( function ( l, i ) {
									return i !== index;
								} ) } );
							},
						} )
					);
				} ),
				el( C.Button, { variant: 'secondary', size: 'compact', onClick: function () {
					update( { benchnote_log: log.concat( [ { date: '', title: '', text: '' } ] ) } );
				} }, __( 'Add entry', 'benchnote' ) )
			),

			// Related projects.
			el(
				Panel,
				{ name: 'benchnote-related', title: __( 'Related projects', 'benchnote' ), className: 'benchnote-panel' },
				el( C.RadioControl, {
					label: __( 'Show', 'benchnote' ),
					selected: mode,
					options: [
						{ label: __( 'From the same category', 'benchnote' ), value: 'auto' },
						{ label: __( 'Picked by hand', 'benchnote' ), value: 'manual' },
						{ label: __( 'None', 'benchnote' ), value: 'off' },
					],
					onChange: function ( value ) {
						update( { benchnote_related_mode: value } );
					},
				} ),
				'manual' === mode ? el( Gap ) : null,
				'manual' === mode
					? el( C.FormTokenField, {
							__nextHasNoMarginBottom: true,
							__next40pxDefaultSize: true,
							__experimentalExpandOnFocus: true,
							label: __( 'Projects', 'benchnote' ),
							value: related.map( function ( id ) {
								return titleById[ id ] || String( id );
							} ),
							suggestions: Object.keys( idByTitle ),
							onChange: function ( tokens ) {
								var ids = [];
								tokens.forEach( function ( token ) {
									var title = typeof token === 'string' ? token : token.value;
									var id = idByTitle[ title ] || parseInt( title, 10 );
									if ( id && ids.indexOf( id ) === -1 ) {
										ids.push( id );
									}
								} );
								update( { benchnote_related: ids } );
							},
					  } )
					: null
			)
		);
	}

	wp.plugins.registerPlugin( 'benchnote', { render: ProjectPanels } );
}( window.wp ) );
