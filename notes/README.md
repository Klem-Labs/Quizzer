# Study notes

This directory is the version-controlled source of truth for official study notes. Markdown (`.md`) is the canonical authoring format.

## Structure

```text
notes/
  <subject>/
    <topic>/
      assets/                    images and diagrams for this topic
      <subtopic>/
        <concept>.md
```

- **Subject** is one of `dbms`, `os`, `cn`, `system-design`, `oops` or `dsa`.
- **Topic** and **subtopic** group related concepts. Omit the subtopic level when a topic is small.
- **Concept files** cover one concept, or a few closely related ones.

Create directories when the first note in them is written. Do not commit empty placeholders.

## Conventions

- Use lowercase kebab-case for file and directory names, for example `two-phase-locking.md`.
- Name files after the concept. Avoid names such as `notes1.md`.
- Start each file with a single `#` title and use `##` and `###` for sections.
- Specify a language on fenced code blocks.
- Store binary assets in the topic's `assets/` directory, link to them with relative paths and include alt text.

## Notes converted from a source document

Source PDFs live in the untracked `referances/` directory. Start each converted note with this frontmatter:

```yaml
---
title: Round Robin Scheduling
subject: os
topic: cpu-scheduling
source: operating systems.pdf
source_pages: [42, 43]            # page positions in the PDF
printed_pages: ["7.43", "7.44"]   # page numbers printed on those pages
status: in_review                 # draft, in_review, published or archived
---
```

- If a note uses two books, prefix each page with the book: `source_pages: ["SDI 16", "DDIA 168"]`. If it uses none, set `source: "supplemental"` and leave both page lists empty.
- `**[Added]**` marks content that is not in the source.
- `**[Corrected]**` marks a factual correction and states what the source said. Spelling and grammar slips are fixed without a mark.
- End each note with `Key facts`, `Commonly confused` and `Prerequisites`. Key facts and unmarked items restate the note.
- Draw Gantt charts as tables so they stay readable as text. Use SVG for other diagrams.
- Leave exercises and past-year questions out of notes.
- Every topic listed in `_subject.json` needs at least 25 scored questions in `content/questions/`. `npm run content:validate` fails otherwise.

Each subject has a `_subject.json` with its name, source and ordered topics. Each topic may include an optional `notes` array of note slugs (without `.md`) to define display and Prev/Next reading order; unlisted files fall back to alphabetical order after them.

## Relationship to the database

Notes are edited here first. The database stores published copies and metadata:

| Repository | Database |
| --- | --- |
| Subject directory | `Subject.slug` |
| Topic or subtopic directory | `Topic.slug`, nested through `Topic.parentId` |
| Concept file path, relative to the repository root | `Note.sourcePath` |
| File content at a given commit | `NoteVersion.content` and `NoteVersion.gitCommitSha` |

`npm run content:sync` copies notes to the database. The app itself reads them from the repository files, so a copy is not needed to see a change locally.
