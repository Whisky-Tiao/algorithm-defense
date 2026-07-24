---
name: large-file-sampling
description: Use when reading long source files, logs, notebooks, PDFs, Word documents, slides, spreadsheets, or generated-looking files without loading unnecessary content.
---

# Large File Sampling

## Goal

Extract the needed information from large files without reading the whole file into context.

## Process

1. Identify why the file matters: symbol, error, section, timestamp, table, or page range.
2. Search inside the file for anchors before reading large ranges.
3. Read small windows around matches.
4. For PDFs, request specific page ranges instead of the whole document.
5. For Word/PPT documents, inspect headings or slide titles before reading full content.
6. For spreadsheets, inspect sheet names, headers, and dimensions before reading rows.
7. For logs, inspect the end or exact timestamp/error window.
8. For notebooks, read only when outputs or markdown are relevant.

## Reading Windows

- Code: function/class plus nearby imports and callers.
- Logs: 50-150 lines around the error or final failure.
- Docs: relevant heading section only.
- PDF: 1-5 pages around the referenced topic.
- Word/PPT: relevant heading section or slide group.
- Excel/CSV: relevant sheet, columns, and row window.
- Generated files: avoid unless the generated output itself is the bug.

## Rules

- Do not read huge files from the beginning just to discover structure.
- Do not include large pasted excerpts in the user response.
- If the file is likely binary or generated, confirm relevance before reading deeply.
- When uncertain, ask for the specific section or search term instead of loading everything.
