# Blog Visual Refresh Design

## Intent

Make Abhiram Pai's blog feel like a distinctive, welcoming editorial publication for technical writing, while preserving its existing lightweight Next.js implementation and core navigation.

## Goals

- Give the homepage a clearer author and writing introduction.
- Make the newest article visually prominent, with the rest of the archive easy to scan.
- Improve article discovery with restrained topic cues using existing post keywords.
- Improve readability on desktop and mobile with more deliberate typography, spacing, and content widths.
- Give long-form articles a more polished reading surface in both light and dark themes.

## Non-goals

- Do not rewrite article copy or change post dates, slugs, or metadata.
- Do not add a newsletter, comments, new external services, or dependencies.
- Do not replace the existing search, RSS, social links, or theme toggle.
- Do not introduce a new archive route, tag-filter behavior, table of contents, or series-navigation behavior in this visual pass.

## Design direction

Use a calm editorial style: readable proportional type for interface and prose, monospace only for code, a restrained accent, and clear hierarchy rather than heavy outlines around every item. The homepage should open with a concise author introduction, highlight the newest post, then present the archive as a consistent, scannable list. Article pages should prioritize a comfortable measure, legible section hierarchy, and visually distinct code.

## Constraints

- Keep the existing Next.js App Router, Tailwind CSS, and component structure.
- Preserve system light/dark theme behavior and maintain contrast in both modes.
- Build on existing post fields (`name`, `summary`, `publishedDate`, `keywords`, and `slug`); do not require new content metadata.
- Keep the layout responsive, keyboard-accessible, and usable without hover.
- No dependencies or external image assets are needed.

## Implementation calls

- Use the introductory line: “Notes on software engineering, AI, and building systems from scratch.” This is a concise editorial summary based on the existing archive; keep it easy to revise.
- Use the first two available keywords as subtle topic chips on archive entries; omit the chips when a post has no keywords.
- Feature the newest post according to the existing publication-date sort, not array order.
- Keep existing card links and navigation behavior intact.
- Treat the local screenshots as historical references; validate the updated app against current source data instead.
