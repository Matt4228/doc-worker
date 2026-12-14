"use client";

import { useState } from "react";
import type { CiteTarget, Source } from "@/lib/types";

const CARD = "mt-2 w-full rounded-lg border border-gray-800 px-3 py-2 text-left text-xs leading-relaxed text-gray-400";

/** The passages retrieval picked, collapsed under the answer. Short
 *  documents and older messages have no passage text, so they show nothing. */
export default function SourcesRow({ sources, onCite }: { sources: Source[]; onCite: (t: CiteTarget) => void }) {
    const [open, setOpen] = useState(false);
    const passages = sources.filter((s) => s.text);
    if (passages.length === 0) return null;

    return (
        <div>
            <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
                className="mt-2 inline-flex items-center gap-1 text-xs text-gray-400 hover:text-gray-200 focus-visible:outline-2 focus-visible:outline-blue-500 transition-colors"
            >
                <span
                    aria-hidden="true"
                    className={`inline-block transition-transform motion-reduce:transition-none ${open ? "rotate-90" : ""}`}
                >
                    ▸
                </span>
                {passages.length} sources
            </button>
            {open && (
                <ul>
                    {passages.map((source, i) => {
                        const page = source.page;
                        const body = (
                            <>
                                {page !== null && <span className="font-semibold text-blue-300">p. {page} </span>}
                                <span className="line-clamp-3">{source.text}</span>
                            </>
                        );
                        return (
                            <li key={source.id ?? i}>
                                {page !== null ? (
                                    <button
                                        type="button"
                                        onClick={() => onCite({ page, text: source.text })}
                                        className={`${CARD} hover:border-gray-600 focus-visible:outline-2 focus-visible:outline-blue-500 transition-colors`}
                                    >
                                        {body}
                                    </button>
                                ) : (
                                    <div className={CARD}>{body}</div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}