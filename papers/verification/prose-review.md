# Proofreading record

The manuscripts retain 28 spelling and punctuation corrections from the previous editing pass. The other 301 of its 329 edits were withdrawn. Each manuscript was checked byte for byte against the saved pre-proofreading text with its current highlighting markup and the listed mechanical corrections. [Applied corrections](MINOR_CORRECTIONS.md) · [All previous edits and their current status](prose-edits.json)

The current checklist contains 229 approval choices across 18 manuscripts. The original 52 service entries carry W-numbers. The 177 additional E entries cover all 254 previously omitted edits and present two earlier wordings that had appeared only inside a larger service rewrite. Of the E entries, 173 show wording supplied or selected by Codex and four credit Grazie for an explicit correction. The checklist links six pairs of alternative wordings. [Wording suggestions](../WORDING_SUGGESTIONS.md) · [All 301 earlier edits and their approval IDs](WITHDRAWN_EDITS.md)

The manuscript still spells one occurrence of Jupyter as “Jypyter”. Its correction is a separate pending checkbox. [E046](../WORDING_SUGGESTIONS.md#literatetex139-139--e046--suggested-by-codex)

## Service coverage

The collection covered 676 source passages across 18 manuscripts, including headings, body prose, footnotes and slide text. Shared passages yielded 601 distinct protected inputs. The two Declarative Kotlin PDF editions use the same source.

JetBrains Grazie inspected all 601 inputs in Rider 2026.2.3.1 with Grazie 262.10968.170. The IDE reported 68 spelling, 31 grammar and 38 style findings. The checklist uses replacements identified by the inspection message at a verified source span. An isolated spelling flag has no provider-supplied replacement.

DeepL Write returned source-matched British English output for 589 of 601 inputs. Twelve had no matching output. Of the 589, 28 changed the protected placeholders and 561 preserved them. The PTS-rk renderer filtered against the name and terminology inventories. The final review also checked technical meaning, surrounding sentences, spelling variants, source offsets and line breaks. [Filter counts](wording-audit.json) · [Source locations, provider evidence and editorial edit IDs](wording-evidence.json)

| Manuscript | Distinct inputs inspected by Grazie | Source-matched DeepL outputs | Mechanical corrections in source | Withdrawn edits | Original W entries | Additional E entries |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [purity.tex](../purity.tex) | 13 | 13 | 0 | 8 | 0 | 4 |
| [objects.tex](../objects.tex) | 71 | 70 | 0 | 12 | 5 | 8 |
| [startup.tex](../startup.tex) | 9 | 9 | 0 | 3 | 1 | 3 |
| [meta.tex](../meta.tex) | 21 | 21 | 0 | 7 | 2 | 6 |
| [verse.tex](../verse.tex) | 12 | 12 | 0 | 3 | 0 | 3 |
| [typeclasses.tex](../typeclasses.tex) | 17 | 17 | 0 | 13 | 3 | 9 |
| [literate.tex](../literate.tex) | 40 | 40 | 1 | 30 | 2 | 15 |
| [academic.tex](../academic.tex) | 32 | 31 | 1 | 17 | 0 | 10 |
| [families.tex](../families.tex) | 13 | 13 | 0 | 9 | 1 | 3 |
| [indexed.tex](../indexed.tex) | 4 | 4 | 0 | 6 | 1 | 4 |
| [distributed.tex](../distributed.tex) | 23 | 22 | 2 | 12 | 4 | 4 |
| [declarative.tex](../declarative.tex) | 26 | 26 | 0 | 9 | 1 | 8 |
| [lifecycle-safety.tex](../lifecycle-safety.tex) | 88 | 85 | 0 | 28 | 12 | 11 |
| [lifecycles.tex](../lifecycles.tex) | 67 | 66 | 0 | 15 | 4 | 10 |
| [common-syntax.tex](../common-syntax.tex) | 94 | 91 | 22 | 93 | 3 | 58 |
| [deps.tex](../deps.tex) | 7 | 7 | 0 | 5 | 0 | 5 |
| [confinement.tex](../confinement.tex) | 46 | 45 | 1 | 12 | 5 | 6 |
| [objects-nominal.tex](../objects-nominal.tex) | 74 | 71 | 1 | 19 | 8 | 10 |

## Built PDFs and highlighting

Two clean builds produced byte-identical files for all 19 editions and 113 pages. All 316 listing instances retain their code and indentation. The TeX logs record 865 Kotlin inline-code occurrences, including Beamer overlays, and 376 distinct literals. The receiver in `file.open` in Objects is set in regular black. [Compiled PDFs](../pdf/) · [SHA-256 manifest](SHA256SUMS)

The 13 published reference editions and their rebuilt counterparts have the same page counts. All 43 page images differ at 144 dpi. All 821 measured nonblank listing lines retain their original starting column. On 31 of those lines, displayed characters or internal spacing differ. [Exact comparison by paper and page](current-differences/README.md) · [Side-by-side sheets](current-differences/page-comparison.pdf)
