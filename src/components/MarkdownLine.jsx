import { parseMarkdown } from "../utils/markdown";
import classes from "./MarkdownLine.module.css";

function renderNodes(nodes) {
  return nodes.map((node, i) => {
    if (typeof node === "string") {
      return node;
    }
    const Tag = node.tag;
    return <Tag key={i}>{renderNodes(node.children)}</Tag>;
  });
}

/** Text line with **bold**, *italic*, ~subscript~ and ^superscript^ markup. */
export default function MarkdownLine({ text }) {
  return (
    <span className={classes.line}>{renderNodes(parseMarkdown(text))}</span>
  );
}
