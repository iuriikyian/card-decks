/**
 * Parser of the small inline markdown subset supported in card lines:
 *   **bold**, *italic*, ~subscript~, ^superscript^
 * Styles can be nested. A backslash makes a marker literal: \*
 * Markers without a matching pair are kept as plain text.
 */
const TAGS = { "**": "strong", "*": "em", "~": "sub", "^": "sup" };
const SPECIAL = "*~^\\";

const isEscape = (text, i) =>
  text[i] === "\\" && i + 1 < text.length && SPECIAL.includes(text[i + 1]);

const isBlank = (char) => char === undefined || /\s/.test(char);

function getMarker(text, i) {
  if (text.startsWith("**", i)) {
    return "**";
  }
  return TAGS[text[i]] ? text[i] : null;
}

/** True if an italic marker opened in `text` is still not closed at its end. */
function hasOpenItalic(text) {
  let count = 0;
  for (let i = 0; i < text.length; i++) {
    if (isEscape(text, i)) {
      i++;
    } else if (text[i] === "*") {
      count++;
    }
  }
  return count % 2 === 1;
}

/** Index of the marker closing the one whose content starts at `start`, or -1. */
function findClosing(text, start, marker) {
  if (isBlank(text[start])) return -1;
  let i = start;
  while (i < text.length) {
    if (isEscape(text, i)) {
      i += 2;
      continue;
    }
    const found = getMarker(text, i);
    if (found === marker && i > start && !isBlank(text[i - 1])) {
      // in "***" the first star may close an italic nested in the bold
      const closesItalic =
        marker === "**" &&
        text[i + 2] === "*" &&
        hasOpenItalic(text.slice(start, i));
      return closesItalic ? i + 1 : i;
    }
    if (marker === "*" && found === "**") {
      const end = findClosing(text, i + 2, "**"); // skip nested bold
      i = end === -1 ? i + 2 : end + 2;
      continue;
    }
    i += found?.length ?? 1;
  }
  return -1;
}

/** Returns a list of strings and { tag, children } nodes. */
export function parseMarkdown(text) {
  const nodes = [];
  let plain = "";
  let i = 0;
  while (i < text.length) {
    if (isEscape(text, i)) {
      plain += text[i + 1];
      i += 2;
      continue;
    }
    const marker = getMarker(text, i);
    if (!marker) {
      plain += text[i];
      i++;
      continue;
    }
    const start = i + marker.length;
    const end = findClosing(text, start, marker);
    if (end === -1) {
      plain += marker;
      i = start;
      continue;
    }
    if (plain) {
      nodes.push(plain);
    }
    plain = "";
    nodes.push({
      tag: TAGS[marker],
      children: parseMarkdown(text.slice(start, end)),
    });
    i = end + marker.length;
  }
  if (plain) {
    nodes.push(plain);
  }
  return nodes;
}
