import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { CitationChip } from "@/components/Citation";
import type { CiteTarget, Source } from "@/lib/types";

/** The server marks citations as [[n]], the nth entry of the message's
 *  sources. Each one with a page becomes a markdown link the `a` override
 *  below renders as a chip. Markers without a page are removed. */
function linkCitations(text: string, sources: Source[]): string {
    return text.replace(/(\s*)\[\[(\d+)\]\]/g, (_, space: string, n: string) => {
        const page = sources[Number(n) - 1]?.page;
        return page == null ? "" : `${space}[p. ${page}](#cite-${n})`;
    });
}

// react-markdown never renders raw HTML from the model's output (that would
// need rehype-raw), and its default URL transform drops javascript: links,
// so model text can't inject markup or script into the page.
export default function Markdown({
    children,
    sources,
    onCite,
}: {
    children: string;
    sources?: Source[];
    onCite?: (t: CiteTarget) => void;
}) {
    const components: Components = {
        a: ({ href, children }) => {
            const cite = href?.match(/^#cite-(\d+)$/);
            const source = cite ? sources?.[Number(cite[1]) - 1] : undefined;
            if (source && source.page != null) {
                const page = source.page;
                return <CitationChip page={page} onClick={() => onCite?.({ page, text: source.text })} />;
            }
            return (
                <a href={href} target="_blank" rel="noopener noreferrer">
                    {children}
                </a>
            );
        },
        // Wide tables scroll inside the chat pane instead of widening it.
        table: ({ children }) => (
            <div className="overflow-x-auto">
                <table>{children}</table>
            </div>
        ),
    };

    return (
        <div
            className="prose prose-invert prose-sm max-w-none
                prose-headings:font-semibold prose-headings:text-gray-100
                prose-h1:text-base prose-h2:text-base prose-h3:text-sm
                prose-p:leading-relaxed prose-li:my-0.5
                prose-a:text-blue-400 prose-a:underline-offset-2
                prose-strong:text-gray-100
                prose-code:rounded prose-code:bg-gray-800 prose-code:px-1 prose-code:py-0.5 prose-code:font-normal
                prose-code:before:content-none prose-code:after:content-none
                prose-pre:border prose-pre:border-gray-800 prose-pre:bg-gray-900
                prose-th:text-gray-200 prose-td:text-gray-300"
        >
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
                {sources ? linkCitations(children, sources) : children}
            </ReactMarkdown>
        </div>
    );
}