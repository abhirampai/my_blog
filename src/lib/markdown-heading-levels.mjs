export function getMarkdownHeadingOffset(markdown) {
  let minimumHeadingLevel = 7;
  let openFence = null;

  for (const line of markdown.split(/\r?\n/)) {
    const fence = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);

    if (openFence) {
      if (fence) {
        const marker = fence[1][0];
        const length = fence[1].length;
        const trailingText = fence[2].trim();

        if (
          openFence.marker === marker &&
          length >= openFence.length &&
          trailingText === ""
        ) {
          openFence = null;
        }
      }

      continue;
    }

    if (fence) {
      const marker = fence[1][0];
      const length = fence[1].length;
      openFence = { marker, length };
      continue;
    }

    const heading = line.match(/^ {0,3}(#{1,6})(?:[ \t]+|$)/);
    if (heading) {
      minimumHeadingLevel = Math.min(minimumHeadingLevel, heading[1].length);
    }
  }

  return minimumHeadingLevel === 7 ? 0 : 2 - minimumHeadingLevel;
}

export function getRenderedHeadingLevel(sourceLevel, headingOffset) {
  return Math.min(6, Math.max(2, sourceLevel + headingOffset));
}
