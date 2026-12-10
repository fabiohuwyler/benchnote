# Benchnote

A home for your projects in WordPress. Each project gets a period (with "Ongoing"), a status, your role, the tools you used, links, a project log and related projects, and there are blocks to show all of it.

**Version** 1.0.0 · **Requires** WordPress 6.6+, PHP 7.4+ · **Tested up to** WordPress 7.1 · **License** GPLv2 or later

Benchnote is for people who make things and want to show them: side projects, client work, experiments, things that are finished and things that never will be. It adds a **Projects** post type at `/work/` and gives every project the details a regular post doesn't have.

## Features

| | |
|---|---|
| **Period** | A single year, a span like *2023 – 2025*, or *2024 – Ongoing*. Wherever your theme shows a project's date, it shows the period instead. |
| **Status** | Idea, Building, Shipped or Retired, shown as a small badge. *Building* has a gently pulsing dot. |
| **Details** | Your role, the tools you used, and as many links as you like (live site, code, write-up). |
| **Project log** | Short dated entries that show how the project grew, displayed as a timeline. |
| **Related projects** | Picked automatically from the same category, or chosen by hand. |

### Blocks

- Project period
- Project status
- Project facts (you choose which details to show)
- Project log (newest or oldest first)
- Related projects (with or without pictures)

Period, status, role and tools are also available as **block bindings**, so you can connect them to a Paragraph or Heading block.

### Works with your theme

Benchnote ships simple single-project and archive templates that use your theme's header and footer. Block themes can replace them with their own `single-benchnote_project.html` and `archive-benchnote_project.html`. The [Quirenote](https://github.com/fabiohuwyler/quirenote) theme has templates made for Benchnote.

### Moving from another portfolio

**Projects → Import** moves entries from another post type (for example Twentig's Portfolio) into Benchnote, along with their categories, tags and featured images. Periods from the Work Period plugin come along too. If you change your mind, an undo button moves everything back.

### Your content stays yours

Projects are regular WordPress posts with post meta. Benchnote adds no custom tables, does no tracking and makes no requests to other websites. If you uninstall the plugin, your projects are kept.

## Installation

1. Download the latest release, or clone this repository into `wp-content/plugins/benchnote`.
2. Activate **Benchnote** under **Plugins**.
3. Go to **Projects → Add New**, or **Projects → Import** to bring in existing projects.
4. Your projects show up at `yoursite.com/work/`.

## Customizing

Change the URL slug (then save **Settings → Permalinks** once):

```php
add_filter( 'benchnote_slug', fn() => 'projects' );
```

Add your own statuses:

```php
add_filter( 'benchnote_statuses', function ( $statuses ) {
	$statuses['paused'] = __( 'Paused', 'my-textdomain' );
	return $statuses;
} );
```

## Troubleshooting

**"Page not found" at `/work/`:** another post type or page may already be using that address. Projects → Import warns you if it finds one. Switch off the other portfolio, then save **Settings → Permalinks** once.

## Project structure

```
benchnote/
├── benchnote.php     # Plugin bootstrap
├── uninstall.php     # Clean-up (keeps your projects)
├── includes/         # Post type, fields, period, blocks, templates, importer
├── blocks/           # facts, log, period, related, status
├── assets/           # Editor and front-end scripts and styles
└── languages/        # Translation template
```

## Changelog

**1.0.0:** First release. Includes the Projects post type with categories and tags, period and "Ongoing", status, role, tools and links, project log, related projects, five blocks, block bindings, default templates, and an importer with undo.

## License

Benchnote © 2026 [Fabio Huwyler](https://profiles.wordpress.org/fabiohuwyler/). Released under the [GNU General Public License v2](https://www.gnu.org/licenses/gpl-2.0.html) or later.
