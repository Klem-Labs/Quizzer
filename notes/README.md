# Study notes

This directory is the version-controlled source of truth for official study notes. Markdown (`.md`) is the canonical authoring format. No notes have been written yet.

## Structure

```text
notes/
  <subject>/
    <topic>/
      assets/                    images and diagrams for this topic
      <subtopic>/
        <concept>.md
```

- **Subject** is one of `dbms`, `os`, `cn`, `oops` or `dsa`.
- **Topic** and **subtopic** group related concepts. Omit the subtopic level when a topic is small.
- **Concept files** cover one concept, or a few closely related ones.

Create directories when the first note in them is written. Do not commit empty placeholders.

## Conventions

- Use lowercase kebab-case for file and directory names, for example `two-phase-locking.md`.
- Name files after the concept. Avoid names such as `notes1.md`.
- Start each file with a single `#` title and use `##` and `###` for sections.
- Specify a language on fenced code blocks.
- Store binary assets in the topic's `assets/` directory, link to them with relative paths and include alt text.

## Relationship to the database

Notes are edited here first. The database stores published copies and metadata:

| Repository | Database |
| --- | --- |
| Subject directory | `Subject.slug` |
| Topic or subtopic directory | `Topic.slug`, nested through `Topic.parentId` |
| Concept file path, relative to the repository root | `Note.sourcePath` |
| File content at a given commit | `NoteVersion.content` and `NoteVersion.gitCommitSha` |

Importing notes into the database is not implemented yet.
