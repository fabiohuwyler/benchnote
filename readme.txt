=== Benchnote ===
Contributors: fabiohuwyler
Tags: portfolio, projects, work, timeline, block
Requires at least: 6.6
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

A home for your projects: period and "Ongoing", status, role, tools, links, a project log and related projects, with blocks to show them.

== Description ==

Benchnote is for people who make things and want to show them: side projects, client work, experiments, things that are finished and things that never will be. It adds a Projects post type at /work/ and gives every project the details a regular post doesn't have.

**Period.** A year, a span like 2023 – 2025, or "2024 – Ongoing". Wherever your theme shows a project's date, it shows the period instead.

**Status.** Idea, Building, Shipped or Retired, shown as a small badge. Building has a gently pulsing dot.

**Details.** Your role, the tools you used and any number of links (the live site, the code, a write-up).

**Project log.** Short dated entries that show how the project grew: the first sketch, the turning points, the launch. Shown as a timeline.

**Related projects.** Picked automatically from the same category, or chosen by hand.

= Blocks =

* Project period
* Project status
* Project facts (choose which details to show)
* Project log (newest or oldest first)
* Related projects (with or without pictures)

Period, status, role and tools are also available as block bindings, so you can connect them to a Paragraph or Heading.

= Works with your theme =

Benchnote brings simple templates for a single project and the work archive that use your theme's header and footer. Block themes can replace them with their own single-benchnote_project.html and archive-benchnote_project.html. The Quirenote theme has templates made for Benchnote.

= Moving from another portfolio =

Already have projects in another post type, for example Twentig's Portfolio? Projects > Import moves them into Benchnote, with their categories, tags and featured images. Periods from the Work Period plugin come along. An undo button moves them back.

= Your content stays yours =

Projects are regular WordPress posts with post meta. No custom tables, no tracking, no requests to other websites. Uninstalling the plugin keeps your projects.

== Installation ==

1. Install and activate Benchnote.
2. Go to Projects > Add New, or Projects > Import to move existing projects.
3. Your projects appear at yoursite.com/work/.

== Frequently Asked Questions ==

= Can I use another address than /work/? =

Yes, with the `benchnote_slug` filter. Save the permalink settings once afterwards.

= I get a "page not found" at /work/ =

Another post type or a page may already use that address. Projects > Import shows a warning if it finds one. Switch off the other portfolio, then go to Settings > Permalinks and save once.

= Can I add my own statuses? =

Yes, with the `benchnote_statuses` filter.

= What happens to the Work Period plugin? =

Benchnote does everything Work Period did for projects, so you can deactivate it after importing. If both are active, Work Period leaves Benchnote's projects alone.

== Screenshots ==

1. A project page with period, status, details, project log and related projects (shown with the Quirenote theme).
2. The project settings in the editor: period and status, role, tools and links.
3. Projects > Import moves entries from another portfolio post type, with an undo button.

== Changelog ==

= 1.0.0 =
* First release: Projects post type with categories and tags, period and "Ongoing", status, role, tools and links, project log, related projects, five blocks, block bindings, default templates and an importer with undo.
