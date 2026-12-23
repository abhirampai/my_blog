import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import postcss from "postcss";

const stylesheet = await readFile(
  new URL("../app/globals.css", import.meta.url),
  "utf8",
);
const css = postcss.parse(stylesheet);

function findDeclarations(selector) {
  const declarations = new Map();
  css.walkRules(selector, (rule) => {
    rule.walkDecls((declaration) => {
      declarations.set(declaration.prop, declaration.value);
    });
  });
  return declarations;
}

function hslToRgb(hue, saturation, lightness) {
  const h = hue / 360;
  const s = saturation / 100;
  const l = lightness / 100;

  if (s === 0) return [l, l, l];

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const hueToRgb = (t) => {
    let value = t;
    if (value < 0) value += 1;
    if (value > 1) value -= 1;
    if (value < 1 / 6) return p + (q - p) * 6 * value;
    if (value < 1 / 2) return q;
    if (value < 2 / 3) return p + (q - p) * (2 / 3 - value) * 6;
    return p;
  };

  return [
    hueToRgb(h + 1 / 3),
    hueToRgb(h),
    hueToRgb(h - 1 / 3),
  ];
}

function hexToRgb(hex) {
  const value = hex.slice(1);
  return [0, 2, 4].map((index) => parseInt(value.slice(index, index + 2), 16) / 255);
}

function luminance(rgb) {
  const channels = rgb.map((channel) =>
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

test("light-theme code comments meet 4.5:1 contrast on the code surface", () => {
  const rootDeclarations = findDeclarations(":root");
  const lightMarkdownDeclarations = findDeclarations(
    '.article-prose[data-color-mode="light"] .wmde-markdown',
  );
  const muted = rootDeclarations.get("--muted");
  const commentColor = lightMarkdownDeclarations.get(
    "--color-prettylights-syntax-comment",
  );

  assert.ok(commentColor, "light code-comment color should be explicitly set");

  const [hue, saturation, lightness] = muted.match(/[\d.]+/g).map(Number);
  const backgroundLuminance = luminance(hslToRgb(hue, saturation, lightness));
  const commentLuminance = luminance(hexToRgb(commentColor));
  const contrast =
    (Math.max(backgroundLuminance, commentLuminance) + 0.05) /
    (Math.min(backgroundLuminance, commentLuminance) + 0.05);

  assert.ok(
    contrast >= 4.5,
    `expected at least 4.5:1 contrast, received ${contrast.toFixed(2)}:1`,
  );
});
