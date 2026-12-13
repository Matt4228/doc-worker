/** A page citation inside an answer. A real button, so it works with the
 *  keyboard and screen readers, styled as a small pill. */
export function CitationChip({ page, onClick }: { page: number; onClick: () => void }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={`Go to page ${page}`}
            className="not-prose mx-0.5 inline-flex rounded-md border border-blue-500/35 bg-blue-500/15 px-1.5 align-[1px] text-[11px] leading-5 text-blue-300 hover:bg-blue-500/25 focus-visible:outline-2 focus-visible:outline-blue-500 transition-colors"
        >
            p. {page}
        </button>
    );
}