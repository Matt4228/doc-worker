# Retrieval eval results

Run 2026-12-13: answers by claude-haiku-5-5, graded by claude-sonnet-5-5 (effort low).
Top 6 chunks of 350 words (50 overlap), embeddings from voyage-4.
Total spend: $5.19 (answers plus grading).

## full (501 pages)

| Method | Correct | Retrieval hit rate | Citation accuracy | Mean cost / question | Median seconds |
|---|---|---|---|---|---|
| whole | 100% (30) | n/a | 32% | $0.1580 | 1.3 |
| keyword | 90% (29) | 69% (26) | 53% | $0.0005 | 1.6 |
| embedding | 100% (30) | 100% (26) | 65% | $0.0004 | 2.0 |
| hybrid | 100% (30) | 96% (26) | 58% | $0.0005 | 2.0 |

## excerpt (100 pages)

| Method | Correct | Retrieval hit rate | Citation accuracy | Mean cost / question | Median seconds |
|---|---|---|---|---|---|
| whole | 100% (17) | n/a | 38% | $0.0065 | 1.0 |
| keyword | 94% (17) | 92% (13) | 67% | $0.0005 | 1.4 |
| embedding | 100% (17) | 100% (13) | 68% | $0.0004 | 1.7 |
| hybrid | 94% (17) | 92% (13) | 61% | $0.0004 | 1.7 |
