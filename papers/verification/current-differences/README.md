# Published PDFs and revised manuscripts

The page sheets place the publication, the revised PDF and a 144 dpi difference mask side by side. Each paper’s report lists text and color changes, listing indentation and the baseline positions of moved listings. The compressed measurements retain every glyph, its font, color and coordinates, every physical row and the exact pixel mask.

[Page comparison](page-comparison.pdf) · [Proofreading record](../prose-review.md) · [First Markdown edition](../differences/README.md)

| Paper | Pages, published / revised | Listing lines | Changed indents | Changed listing text or internal spaces | Changed pixels |
| --- | --- | --- | --- | --- | --- |
| [Data, constant expressions, pure functions](purity.md) | 1 / 1 | 7 | 0 | 0 | 9,522 |
| [Objects, lifecycles, and structured concurrency](objects.md) | 8 / 8 | 207 | 0 | 0 | 209,316 |
| [Startup and dependency injection](startup.md) | 1 / 1 | 23 | 0 | 0 | 24,153 |
| [On type providers for Kotlin](meta.md) | 2 / 2 | 23 | 0 | 0 | 55,366 |
| [First-class query functions for Kotlin](verse.md) | 1 / 1 | 12 | 0 | 0 | 36,188 |
| [Type classes for Kotlin](typeclasses.md) | 2 / 2 | 36 | 0 | 0 | 35,395 |
| [Literate Kotlin](literate.md) | 4 / 4 | 43 | 0 | 0 | 93,911 |
| [Academic Kotlin](academic.md) | 3 / 3 | 44 | 0 | 6 | 117,053 |
| [Distributed Kotlin](distributed.md) | 4 / 4 | 81 | 0 | 0 | 211,013 |
| [Dependency Injection](deps.md) | 1 / 1 | 30 | 0 | 5 | 29,741 |
| [Structured resource management](confinement.md) | 6 / 6 | 117 | 0 | 6 | 156,795 |
| [Resources, lifecycles, and structured concurrency](objects-nominal.md) | 8 / 8 | 188 | 0 | 14 | 311,513 |
| [Declarative Kotlin, Embedded solvers and Verse calculus](declarative-2025.md) | 2 / 2 | 10 | 0 | 0 | 45,479 |

A pixel counts when any RGB channel differs. A blank panel represents a page present in only one edition. Page and line numbers are one-based. Each measurement file contains the original and revised glyph arrays, including mapped Unicode, measured and interpreted x positions, baseline y, typeface, size, RGB, role and bounding box. Listings are matched by manuscript line even if they move between pages. [Measurement format](../differences/README.md#how-to-read-the-measurements)

Regenerate with the following commands from the repository root.

```sh
python tools/compare_pdfs.py --built-dir papers/pdf --require report --output papers/verification/current.json
python tools/audit_pdfs.py --edition current -o papers/verification/current-differences
```
