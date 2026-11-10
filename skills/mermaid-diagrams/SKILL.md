---
name: mermaid-diagrams
description: Use when a README, ADR, PR, issue, or doc needs a diagram that lives as text in Markdown, or when a Mermaid block fails to render. Picks the diagram type from the question, keeps it small, avoids parser traps, and validates before committing. Not for interactive architecture diagrams (use archify) or Obsidian canvases (use json-canvas).
---

# Mermaid Diagrams

A diagram answers one question. Write the question first, then draw only what answers it.

## 1. Name the question

Write one sentence: "This diagram shows how a request reaches the database", or "This shows the
states an order moves through". If you cannot write it, the doc does not need a diagram yet.

## 2. Pick the type

| The question is about | Use | Header |
| --- | --- | --- |
| Steps, branches, a pipeline | Flowchart | `flowchart LR` or `flowchart TD` |
| Who calls whom, in what order | Sequence | `sequenceDiagram` |
| Lifecycle of one thing | State | `stateDiagram-v2` |
| Tables and relations | Entity relationship | `erDiagram` |
| Types and their members | Class | `classDiagram` |
| Work over calendar time | Gantt | `gantt` |
| Events in order, no durations | Timeline | `timeline` |
| Branch and merge history | Git graph | `gitGraph` |
| Parts of a whole by share | Pie | `pie` |

Choose by the question, not by habit. A flowchart of API calls hides the order; use a sequence
diagram.

## 3. Keep it readable

- At most about 15 nodes or 10 messages. Split larger diagrams by question.
- One direction per flowchart. Use `LR` for pipelines and `TD` for hierarchies.
- Short labels. Put detail in the prose under the diagram.
- Group with `subgraph` only when the group is a real boundary: a service, a process, a network.
- Do not style colors unless color carries meaning. GitHub renders light and dark themes, and fixed
  colors often fail in one of them.

## 4. Avoid the parser traps

- Quote labels that contain punctuation, parentheses, or keywords: `A["Parse (strict)"]`.
- Node ids are plain words. Put spaces and symbols in the label, never in the id.
- A lowercase node id `end` breaks flowcharts. Use `done` or `End`.
- In sequence diagrams, `-->>` is a dashed reply and `->>` a solid call. Use `activate` and
  `deactivate` in pairs, or `+` and `-` on the arrow.
- `erDiagram` relationship lines need a label: `USER ||--o{ ORDER : places`.
- Escape `#` and `;` in labels with `#35;` and `#59;`, or quote the whole label.
- Do not put HTML in labels. GitHub sanitizes most of it.
- In Markdown, use a fenced block with the language `mermaid`.

## 5. Validate

Use the first check that is available:

1. Mermaid CLI, if installed or if the project already uses Node:

   ```bash
   npx -y @mermaid-js/mermaid-cli -i diagram.mmd -o /tmp/diagram.svg
   ```

   A parse error fails with a line number. Fix it before committing.
2. A local preview the project already has, such as the docs site build.
3. If nothing can run, re-read the block against section 4 and say in the PR that the diagram was
   not rendered.

Do not report a diagram as working until one of these passed.

## 6. Place it

- Put the diagram right after the sentence that introduces it, not at the end of the doc.
- One sentence above it says what to look at. The prose below covers what the diagram omits.
- Keep the source in the doc. Do not commit a rendered PNG unless the target cannot render Mermaid.
- When the system changes, update the diagram in the same change.

## Example

```mermaid
sequenceDiagram
    participant C as Client
    participant A as API
    participant Q as Queue
    participant W as Worker
    C->>+A: POST /exports
    A->>Q: enqueue job
    A-->>-C: 202 Accepted (job id)
    Q->>+W: deliver job
    W-->>-Q: ack
```

The question: "What happens between an export request and its result?" The diagram stops at the
ack because polling is described in the text below it.
