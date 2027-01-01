import { describe, expect, test } from "vitest";
import { parseMarkdown } from "./markdown";

const toHtml = (nodes) =>
  nodes
    .map((n) =>
      typeof n === "string" ? n : `<${n.tag}>${toHtml(n.children)}</${n.tag}>`,
    )
    .join("");

describe("parseMarkdown", () => {
  test.each([
    ["", ""],
    ["plain text", "plain text"],
    ["**bold**", "<strong>bold</strong>"],
    ["das *Haus* hier", "das <em>Haus</em> hier"],
    ["H~2~O", "H<sub>2</sub>O"],
    ["m^2^", "m<sup>2</sup>"],
    ["**a** b **c**", "<strong>a</strong> b <strong>c</strong>"],
    // nesting
    ["***x***", "<strong><em>x</em></strong>"],
    ["**a *b* c**", "<strong>a <em>b</em> c</strong>"],
    ["**a *b***", "<strong>a <em>b</em></strong>"],
    ["*a **b***", "<em>a <strong>b</strong></em>"],
    ["*a **b** c*", "<em>a <strong>b</strong> c</em>"],
    ["**x^2^**", "<strong>x<sup>2</sup></strong>"],
    // kept as plain text
    ["**open", "**open"],
    ["2 * 3 * 4", "2 * 3 * 4"],
    ["* item", "* item"],
    ["~5 km, ~10 km", "~5 km, ~10 km"],
    ["Ich ___ müde", "Ich ___ müde"],
    ["****", "****"],
    ["a ~~ b", "a ~~ b"],
    // escapes
    ["\\*a\\*", "*a*"],
    ["*a\\*b*", "<em>a*b</em>"],
    ["a\\b", "a\\b"],
    // no raw html
    ["<b>x</b>", "<b>x</b>"],
  ])("%s", (text, expected) => {
    expect(toHtml(parseMarkdown(text))).toBe(expected);
  });
});
