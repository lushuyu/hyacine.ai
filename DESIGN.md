# Design

## Source of truth

Active · 2026-12-16 · Hyacine home and Cerydra

The owner’s brief sets the content and deployment boundaries. The five petals and colours come from
`public/landing/brand.jsx` and `site-brand.jsx`. The two HTML entries own metadata and the old hash
routes. Daily keeps its own design and shares only the language preference at runtime.

## Brand

Present a one-person lab as a small, edited body of work. Give the lab a recognisable five-petal
mark and a larger, intricate mathematical illustration. Let the projects, live dashboard and
source link establish credibility. Avoid social proof, status badges and marketing slogans.

## Product goals

Make the lab’s two activities clear at a glance. Help readers reach a project directly and
understand Cerydra’s deployment and trading limits without an account or signup.

## Personas and jobs

Design for a reader comparing model evaluations, a developer looking for the self-hosted
digest, and a group deciding what it could ask Cerydra. Assume a first visit on either a
phone or a wide screen.

## Information architecture

The masthead links to the lab, projects and language choices. Home leads from a short statement
to a linked project index. Cerydra pairs an introduction with examples of group questions
and a plainly visible explanation of the optional pack. Keep links to related work in the footer.

## Design principles

Let the illustration carry colour and the type carry meaning. Use shared edges and fine rules
to organise the index. Give each language its own phrasing and line lengths even when this
changes the height of the composition.

## Visual language

- Set dark ink and a single violet accent on light paper. Use pink, periwinkle and sky in the artwork.
- Pair Newsreader with Noto Serif SC for display, DM Sans with Noto Sans SC for reading and controls.
  Keep Latin first in the stack and avoid tracking Chinese. Reserve italics for Latin.
- Place an illustrated figure beside the statement. Use generous margins and tighter spacing within
  a project. Keep corners square on editorial content. Reserve rounded glass for small controls.
- Derive both figures from repeated curves. Keep autonomous motion slow and subtle.

## Components

`src/site/` owns the masthead, footer, figures and icons. Pages own the content hierarchy.
`src/index.css` owns layout and colour. Use the installed Liquid Glass button for actions
and tabs for language, following the kit’s layout guide. Preserve its source and motion.

## Accessibility

Aim for WCAG AA contrast, visible focus, descriptive control names and real links.
Keep decorative art out of the reading order. Respect motion preferences for the page’s
own effects and leave all glass behaviour to the kit.

## Responsive behavior

Stack the introduction and art on small screens. Keep all projects reachable without hover.
Let descriptions gain their own line before they crowd project titles. Check at 320, 390,
tablet and desktop widths.

## Interaction states

Show text immediately while fonts load. Language changes update the document and choice in
`hy-lang`. If storage is unavailable, allow switching for the current visit. Use ordinary
navigation for the links. There are no forms or fetched records needing empty or success states.

## Content voice

Use concrete, short descriptions. Present examples as questions, with no invented answers or
user quotes. Keep US stock information explicitly optional and read-only in both languages.

## Implementation constraints

Keep Vite’s two React entries, local font subsets, immutable kit files and verbatim Daily assets.
Build, serve dist, inspect both languages on phone and desktop, check the console, and compare
the Daily files with the starting revision.

## Open questions

None for this revision.
