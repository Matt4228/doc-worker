from services.citations import cite_retrieval, cite_whole, strip_citations
from services.retrieval import Retrieved

CHUNKS = [
    Retrieved(id=10, page=5, content="first passage"),
    Retrieved(id=11, page=9, content="second passage"),
    Retrieved(id=12, page=None, content="third passage"),
]


def test_valid_retrieval_markers_become_canonical():
    answer, sources = cite_retrieval("See [2].", CHUNKS)
    assert answer == "See [[2]]."
    assert len(sources) == 3
    assert (sources[1].id, sources[1].page, sources[1].text) == (11, 9, "second passage")


def test_out_of_range_marker_is_removed():
    assert cite_retrieval("Yes [9].", CHUNKS)[0] == "Yes."


def test_zero_is_not_a_valid_marker():
    assert cite_retrieval("Yes [0].", CHUNKS)[0] == "Yes."


def test_marker_lists_are_split():
    assert cite_retrieval("Both [1, 3].", CHUNKS)[0] == "Both [[1]][[3]]."


def test_a_list_keeps_only_its_valid_markers():
    assert cite_retrieval("Both [1, 7].", CHUNKS)[0] == "Both [[1]]."


def test_whole_mode_removes_page_markers():
    # Whole-mode citations often used the page numbers printed in the
    # document, so short documents show no chips (see eval/README.md).
    assert cite_whole("A [Page 4]. B [p. 3]. C [Page 1, 2].") == ("A. B. C.", [])


def test_strip_citations():
    assert strip_citations("A [[1]] b [[2]].") == "A b."
