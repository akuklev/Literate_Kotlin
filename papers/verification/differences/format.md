# Measurement files

Each paper’s gzip-compressed JSON contains both file identities, both SHA-256 values and the ordered list of pages. The two file records contain PDF metadata, byte lengths, cross-reference slot counts, trailer dictionaries, embedded font names and program hashes, font versions where readable, hyperlinks, bookmark destinations, vector drawing geometry and image information.

Each page contains its point dimensions, raster DPI, mask bounding box in pixel coordinates, changed-pixel count and a Base64 PNG in `mask_png`. A white mask pixel differs in at least one RGB channel. Rows and glyphs in `original` and `rebuilt` retain the underlying measurements.

| Field | Array layout or interpretation |
| --- | --- |
| Row | One-based line, nominal baseline, displayed text, manuscript source line, fence number and language, measured code cells, indentation in columns, cell width and glyphs. Null source and fence indicate running text. |
| `glyphs` | Character, raw x and y origin, raw right bounding edge, logical x on the monospaced grid when applicable, embedded face, effective size, foreground RGB, role, preceding displayed gap, synthetic-character flag, preceding gap from text extraction or span separation before grid adjustment, and raw bounding box. |
| `opcodes` | SequenceMatcher operation, start and end in the original nonspace character stream, start and end in the rebuilt stream. Half-open zero-based offsets. Concatenate the original or rebuilt row glyphs to reconstruct each stream. |
| `text_edits` | Operation and contextual excerpts on each side. Each excerpt gives its physical line, preceding context, changed text and following context. The original Logix circle maps to U+0A37. The Markdown reports display a circle in code examples. |
| `word_edits` | Original and rebuilt runs of Unicode word tokens for each mismatch. Case and boundaries are preserved. Superscript footnote numbers are separated from the preceding word. |
| `styles` | Original line, rebuilt line, original and rebuilt starting nonspace glyph positions, matched text, original and rebuilt roles, original face and RGB, rebuilt face and RGB. A range ends at the next unmatched character, line boundary or change of styling. Its length includes text-internal spaces. |
| `inline` | Original and rebuilt line, starting glyph on both sides, text, both roles, whether the union bounding rectangle contains a changed pixel, whether any aligned character changes face name or RGB. |
| `blocks` | Original and rebuilt line, manuscript source line, fence number, language, two indents in cells, two displayed text strings, two first-character x values and two baselines. |
| `leading` | Target line on both sides and the old/new distance from the previous physical baseline. |
| `positions` | Original and rebuilt line, matched glyph count, both line-start x values, both baselines, min/max Δx, min/max Δy and min/max effective-size change over aligned glyphs. |
| `gaps` | Original and rebuilt line, original starting and ending glyph index, rebuilt starting and ending glyph index, both characters, both origin-to-origin distances and whether a display space intervenes. Listed from 0.05 pt. All smaller distances can be calculated from the raw glyph arrays. |
| `wrap` | Original rows on either side of the boundary, corresponding rebuilt rows and two excerpts. |
| `pixel_regions` | Disjoint pixel counts for listing glyph regions, inline-code regions, monospaced links and the remainder of the page. |
| `fences` | Fence number, language, first and last nonblank source line and average text-match score. The match is monotonic in manuscript order. |
