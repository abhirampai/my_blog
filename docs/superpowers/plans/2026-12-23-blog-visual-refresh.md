# Blog Visual Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refresh the blog into a more distinctive, readable editorial experience across the homepage and article pages.

**Architecture:** Keep the existing Next.js App Router, Tailwind, and content model. Add a small pure helper for choosing the featured post and topic labels, then update the shared shell, homepage presentation, and article reading surface in their existing components.

**Tech Stack:** Next.js 15, React, Tailwind CSS, Node's built-in test runner.

**Spec:** `docs/superpowers/specs/2026-12-23-blog-visual-refresh-design.md`

## Global Constraints

- Keep the existing Next.js App Router, Tailwind CSS, and component structure.
- Preserve system light/dark theme behavior and maintain contrast in both modes.
- Build on existing post fields; do not require new content metadata.
- Keep the layout responsive, keyboard-accessible, and usable without hover.
- Add no dependencies or external image assets.
- Preserve existing search, RSS, social links, theme toggle, and article navigation behavior.

## Review Focus

- Missing/empty keywords must not render empty topic chips; pin with a helper unit test.
- An empty post list must not crash or render an invalid featured post; pin with a helper unit test.
- Sorting the homepage must not mutate the source post list; pin with a helper unit test.
- Long titles and summaries must wrap without horizontal overflow at narrow widths; check at mobile viewport widths.
- Both light and dark themes must retain readable text, borders, and code contrast; verify both themes during visual review.

---

### Task 1: Shared editorial shell and author introduction

**Files:**
- Modify: `src/app/layout.js`
- Modify: `src/app/globals.css`
- Modify: `src/components/Header.jsx`
- Test: `tests/markdown-serving.integration.test.mjs`

**Interfaces:**
- Consumes: Existing theme provider and navigation components.
- Produces: A centered, responsive editorial container and a concise author introduction shared by all pages.

- [x] **Step 1: Write a failing homepage-introduction integration test**

Add a test that fetches `/`, expects HTTP 200, and asserts the exact visible introduction line: “Notes on software engineering, AI, and building systems from scratch.”

- [x] **Step 2: Run the test to verify it fails**

Run: `MARKDOWN_TEST_URL=http://localhost:3002 node --test --test-name-pattern='home page introduces' tests/markdown-serving.integration.test.mjs`
Expected: FAIL because the homepage does not yet include the introduction.

- [x] **Step 3: Remove the global monospace presentation and establish the shell**

Update the root body and shared container to use proportional system typography, a readable maximum width, and responsive page gutters. Define subtle light/dark background and accent treatments in existing CSS/Tailwind patterns; keep monospace available for code.

- [x] **Step 4: Refine the author introduction**

Keep the avatar, name, job link, and RSS link. Add the line “Notes on software engineering, AI, and building systems from scratch.” and tune alignment and spacing for desktop and mobile.

- [x] **Step 5: Run the test and verify shared-shell behavior**

Run: `MARKDOWN_TEST_URL=http://localhost:3002 node --test --test-name-pattern='home page introduces' tests/markdown-serving.integration.test.mjs`
Expected: PASS for the homepage introduction.

Run: `yarn build`
Expected: Build succeeds with the updated layout and metadata components.

Manually check: Header/nav fit at 375px and desktop widths; light and dark modes remain legible.

---

### Task 2: Featured post and scannable archive

**Files:**
- Create: `src/lib/blog-display.mjs`
- Create: `src/lib/blog-display.test.mjs`
- Modify: `package.json`
- Modify: `src/app/page/BlogPreviews.jsx`
- Modify: `src/app/page/BlogPreview.jsx`

**Interfaces:**
- Consumes: Existing blog objects with `name`, `summary`, `publishedDate`, `keywords`, and `slug`.
- Produces: `getBlogSections(posts) -> { featured, archive }` and `getPostTopics(post) -> string[]`.

- [x] **Step 1: Write helper tests**

Add Node tests asserting that:
- `getBlogSections` selects the newest post by `publishedDate` and returns the others in descending date order.
- It returns `{ featured: null, archive: [] }` for an empty list.
- It leaves the input array order unchanged.
- `getPostTopics` returns at most the first two keywords and returns `[]` for missing keywords.

- [x] **Step 2: Run tests to verify they fail**

Run: `node --test src/lib/blog-display.test.mjs`
Expected: FAIL because the helper module does not yet exist.

- [x] **Step 3: Implement and register the pure display helpers**

Implement both exports in `src/lib/blog-display.mjs`. Sort a copy of the input list, not the original array. Update the `test` script in `package.json` to run all `src/lib/*.test.mjs` files.

- [x] **Step 4: Run helper tests**

Run: `node --test src/lib/blog-display.test.mjs`
Expected: PASS for all helper cases.

- [x] **Step 5: Build the homepage hierarchy**

Render the newest post as a distinct featured entry followed by a consistently styled archive. Add subtle keyword chips when available. Preserve existing post links, dates, and full summaries.

- [x] **Step 6: Verify the homepage**

Run: `yarn test && yarn build`
Expected: Existing and new tests pass; the production build succeeds.

Manually check: One-post and many-post layouts, long title wrapping, and keyword chip wrapping at mobile width.

---

### Task 3: Article reading surface

**Files:**
- Modify: `src/app/page/Blog.jsx`
- Modify: `src/app/page/BlogPreview.jsx`
- Modify: `src/components/Navbar.jsx`
- Modify: `src/components/ThemeToggle.jsx`
- Modify: `src/components/Header.jsx`
- Modify: `src/app/page/BlogPreviews.jsx`
- Modify: `src/app/globals.css`
- Create: `src/lib/markdown-heading-levels.mjs`
- Create: `src/lib/markdown-heading-levels.test.mjs`
- Create: `src/lib/article-contrast.test.mjs`
- Test: `tests/markdown-serving.integration.test.mjs`

**Interfaces:**
- Consumes: Existing rendered Markdown and theme state.
- Produces: A legible, responsive prose column with clear heading, link, image, and code styling; per-document Markdown headings normalize below the article title.

- [x] **Step 1: Write failing review-regression tests**

Add tests for one primary heading per route, mobile navigation sizing, long-token wrapping, Markdown heading normalization, and light code-comment contrast.

- [x] **Step 2: Run the tests to verify they fail**

Run: targeted Node tests and the integration tests against the previous production build.
Expected: FAIL on the missing responsive styles, heading helper, and light comment override.

- [x] **Step 3: Improve article header and prose measure**

Align article title and metadata to a clear reading hierarchy, constrain the prose measure, and increase section/paragraph rhythm. Normalize each document’s shallowest Markdown section to `<h2>`, preserving relative nesting; use proportional type for prose and retain monospace only for code. Make navigation controls fit 320px and allow unbroken preview text to wrap.

- [x] **Step 4: Refine code and media presentation**

Give code blocks and inline code a distinct but restrained surface in both themes. Ensure article images remain responsive and do not overflow the reading column. Set the light-theme code-comment token to meet at least 4.5:1 contrast on the muted code background.

- [x] **Step 5: Run the integration tests and verify article rendering**

Run: `yarn test && MARKDOWN_TEST_URL=http://localhost:3009 yarn test:integration && yarn build`
Expected: All tests and the production build pass.

Manually check: One technical article with code and images, one personal article, and both themes at mobile and desktop widths.
