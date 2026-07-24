---
name: document-file-reading
description: Use when reading non-code documents such as Word, PDF, PowerPoint, Excel, screenshots, lecture notes, reports, and scanned materials efficiently.
---

# Document File Reading

## Goal

Extract the useful content from documents like Word, PDF, PPT, Excel, and screenshots without loading or summarizing irrelevant pages.

## Process

1. Identify the document type and the user's goal:
   - quick summary
   - extract requirements
   - find a section
   - study/review material
   - compare documents
   - convert to structured notes
2. Ask for or infer the relevant scope: pages, headings, chapters, sheets, slides, tables, or keywords.
3. For PDFs, read specific page ranges first, especially table of contents and referenced pages.
4. For Word documents, extract headings, paragraphs, tables, and comments if available; preserve section hierarchy.
5. For Excel files, inspect workbook sheet names and dimensions before reading full sheets.
6. For PPT files, read slide titles and notes first, then expand only relevant slides.
7. For scanned PDFs or screenshots, use visual reading/OCR-style extraction and flag uncertain text.
8. Return structured output with source locations when possible.

## Document Strategy

### PDF

- Start with table of contents, page range, or keyword target.
- Read 1-5 pages around the relevant section.
- For textbooks, separate definitions, formulas, examples, and exercises.

### Word / DOCX

- Start with headings and tables.
- Preserve numbering and requirement wording.
- Extract only relevant sections unless the user asks for a full summary.

### Excel / CSV

- First inspect sheet names, column headers, row counts, and obvious summary tabs.
- Read selected sheets/columns/rows based on the task.
- Avoid dumping full tables into the response.

### PPT / Slides

- Start with slide titles and speaker notes.
- Group slides by topic.
- Extract decisions, requirements, diagrams, or study points depending on the task.

### Images / Screenshots

- Extract visible text and layout.
- Mention uncertainty for blurry, cropped, or handwritten parts.
- Do not infer hidden content.

## Output Format

```markdown
## 文件理解
- 类型：
- 范围：
- 目标：

## 关键内容
- <按章节/页码/表格/幻灯片整理>

## 需要用户确认
- <范围不清、文字不确定、缺页等>

## 下一步
- <继续读哪个范围或执行什么任务>
```

## Rules

- Do not read an entire long document by default.
- Prefer page ranges, headings, sheets, slides, tables, or keywords.
- Preserve exact wording for requirements, formulas, deadlines, grading criteria, and legal/contract text.
- For study materials, separate exam scope from optional/self-study sections.
- For scanned or image-based documents, explicitly mark uncertain OCR text.
