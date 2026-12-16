import type { Nodes, Paragraph, Root, Text } from "mdast";
import remarkDirective from "remark-directive";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import type { Plugin } from "unified";
import { SKIP, visit } from "unist-util-visit";

// FIXME: this is a temporary function because we're not doing directives work yet
// atm, there's no directives to handle yet, so put any that have been written back into the markup
// as the text that was written rather than letting them render as empty <div>s.
const restoreUnhandledDirectives: Plugin<[], Root> = () => (tree, file) => {
    const source = String(file.value);
    visit(tree, (node, index, parent) => {
        if (
            node.type !== "textDirective" &&
            node.type !== "leafDirective" &&
            node.type !== "containerDirective"
        )
            return;
        if (!parent || index === undefined) return;

        const text: Text = {
            type: "text",
            value: source.slice(
                node.position?.start.offset,
                node.position?.end.offset
            )
        };
        const replacement: Text | Paragraph =
            node.type === "textDirective"
                ? text
                : { type: "paragraph", children: [text] };
        parent.children.splice(index, 1, replacement as never);
        return SKIP;
    });
};

const mdastProcessor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkDirective)
    .use(restoreUnhandledDirectives)
    .freeze();

const hastProcessor = mdastProcessor().use(remarkRehype).freeze();

export const notesToHast = (source: string) =>
    hastProcessor.runSync(hastProcessor.parse(source), source);

const BLOCK_PARENTS = new Set<Nodes["type"]>([
    "root",
    "blockquote",
    "list",
    "listItem",
    "table",
    "tableRow",
    "footnoteDefinition"
]);

const plainText = (node: Nodes): string => {
    if (node.type === "html") return "";
    if (node.type === "break") return "\n";
    if ("value" in node) return node.value;
    if (!("children" in node)) return "";
    return node.children
        .map(plainText)
        .join(BLOCK_PARENTS.has(node.type) ? "\n" : "");
};

export const notesToPlainText = (source: string) =>
    plainText(mdastProcessor.runSync(mdastProcessor.parse(source), source));
