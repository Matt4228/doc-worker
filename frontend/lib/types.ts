/** GET /documents/{id}: metadata plus extracted text, never the file bytes. */
export interface DocumentDetail {
    id: string;
    filename: string;
    created_at: string;
    content_type: string | null;
    /** Whether the original PDF is stored and can be rendered. */
    has_file: boolean;
    /** Extracted text, shown when there's no file to render. */
    content: string;
}

/** One citation target from the server. Mirrors Source in backend/models.py:
 *  a retrieved passage (id and text set), with its page when known. */
export interface Source {
    id: number | null;
    page: number | null;
    text: string | null;
}

/** What a chip or a source card asks the document viewer to show. */
export interface CiteTarget {
    page: number;
    text: string | null;
}

/** A citation click on its way to the viewer. seq goes up on every click,
 *  so clicking the same chip twice jumps twice. */
export type Jump = CiteTarget & { seq: number };