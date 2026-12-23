import assert from "node:assert/strict";
import test from "node:test";

import {
  getMarkdownHeadingOffset,
  getRenderedHeadingLevel,
} from "./markdown-heading-levels.mjs";

test("keeps a document beginning at h2 nested beneath the article title", () => {
  const markdown = "## Section\n### Subsection";
  const offset = getMarkdownHeadingOffset(markdown);

  assert.equal(offset, 0);
  assert.equal(getRenderedHeadingLevel(2, offset), 2);
  assert.equal(getRenderedHeadingLevel(3, offset), 3);
});

test("promotes a document beginning at h3 so its top-level sections become h2", () => {
  const markdown = "### Section\n#### Subsection";
  const offset = getMarkdownHeadingOffset(markdown);

  assert.equal(offset, -1);
  assert.equal(getRenderedHeadingLevel(3, offset), 2);
  assert.equal(getRenderedHeadingLevel(4, offset), 3);
});

test("demotes source h1 headings beneath the article title", () => {
  const markdown = "# Section\n## Subsection";
  const offset = getMarkdownHeadingOffset(markdown);

  assert.equal(offset, 1);
  assert.equal(getRenderedHeadingLevel(1, offset), 2);
  assert.equal(getRenderedHeadingLevel(2, offset), 3);
});

test("ignores heading-like lines inside fenced code blocks", () => {
  const markdown = "```md\n# Code sample\n```\n## Real section";

  assert.equal(getMarkdownHeadingOffset(markdown), 0);
});

test("does not mistake a code fence with an info string for a closing fence", () => {
  const markdown = "```md\n```js\n# Code sample\n```\n## Real section";

  assert.equal(getMarkdownHeadingOffset(markdown), 0);
});

test("uses no offset when Markdown contains no headings", () => {
  assert.equal(getMarkdownHeadingOffset("Just a paragraph."), 0);
});
