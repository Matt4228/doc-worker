import re
from models import Source
from services.retrieval import Retrieved

# What the model writes. Retrieval mode: [2] or [1, 3], numbering the
# excerpts it was given. Whole mode: [Page 12], [p. 12] or [Page 1, 2].
# The leading whitespace is captured so a removed marker takes it along.
_RETRIEVAL_MARKER = re.compile(r"(\s*)\[(\d+(?:\s*,\s*\d+)*)\]")
_PAGE_MARKER = re.compile(r"(\s*)\[(?:page|p\.)\s*(\d+(?:\s*,\s*\d+)*)\]", re.IGNORECASE)

# What gets stored and sent to the frontend: [[n]] is the nth entry of the
# message's sources (1-based), so a chip can only ever point at a source
# the server checked.
_CANONICAL = re.compile(r"\s*\[\[\d+\]\]")

def _rewrite(pattern: re.Pattern, answer: str, to_canonical) -> str:
    """Replace each marker list with canonical markers for its valid
    numbers, or remove it (and the space before it) if none are valid."""
    def replace(match: re.Match) -> str:
        numbers = [int(n) for n in re.findall(r"\d+", match.group(2))]
        valid = [i for i in (to_canonical(n) for n in numbers) if i is not None]
        if not valid:
            return ""
        return match.group(1) + "".join(f"[[{i}]]" for i in valid)
    return pattern.sub(replace, answer)

def cite_retrieval(answer: str, chunks: list[Retrieved]) -> tuple[str, list[Source]]:
    """Every retrieved chunk becomes a source, in order, so the sources row
    shows all of them. Markers outside 1..len(chunks) are dropped."""
    sources = [Source(id=c.id, page=c.page, text=c.content) for c in chunks]
    answer = _rewrite(_RETRIEVAL_MARKER, answer, lambda n: n if 1 <= n <= len(chunks) else None)
    return answer, sources

def cite_whole(answer: str) -> tuple[str, list[Source]]:
    """Whole mode shows no page chips. The eval found its citations often
    used the page numbers printed in the document instead of our [Page N]
    markers (52% on the right page, against 68% for retrieval), and a chip
    that points at the wrong page is worse than none. Any marker the model
    writes anyway is removed."""
    return _PAGE_MARKER.sub("", answer), []

def strip_citations(text: str) -> str:
    """Remove canonical markers from a stored answer before it goes back
    to the model as history: the numbers meant nothing outside that turn."""
    return _CANONICAL.sub("", text)
