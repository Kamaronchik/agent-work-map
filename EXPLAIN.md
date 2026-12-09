# EXPLAIN.md — rules for showing your work as a mind map

These rules work for any coding agent (Claude Code, Codex, Cursor, others) and any user.
Each person connects them once with `npm run setup` in the app folder (see README.md).
Maps are personal: they are saved in the user's own home folder (`~/.explain-maps`), never in the app or the project.
Then the user can say
"show me what you did" / "покажи, что ты сделал" / "объясни поэтапно".

## When to use
Use these rules when the user asks you to show or explain what you did in this
session or in the last work on the project. Not for normal answers.

## 1. Collect the facts
- Work from this session: use what really happened (what was asked, read, changed, run, checked, what broke).
- No memory of the work (new session): run `git log --oneline -15`, `git diff --stat` for recent commits and `git status`. Read changed files only as much as needed.
- Never invent steps. If something was not checked, say so.

## 2. Build the tree
- `root` = the main idea: what was done, in 3-7 words. Its `what` is the result in 1-2 sentences.
- `root.children` = 2-6 main parts of the work (for example: studied the project, built X, translated, checked, fixed).
- Their `children` = concrete actions. Max 4 levels below the root. Max 5 children per box.
- Several boxes lead into one (for example three roles share one piece of code): put the shared box as a child of the
  MIDDLE box and list the others in `alsoFrom`. Only siblings can join (boxes with the same parent). The map draws an arrow from each of them into the shared box.
- `links` (optional) = a dashed line between two boxes in DIFFERENT branches when one caused or depends on the other. Not between a box and its own child (the arrow already shows that).

### Pattern for explaining code
When the work has real code worth understanding, end the branch like this:
1. the parts (for example roles, pages, features) →
2. one **code box**: `files` = where it is written (with a note for each file), `uses` = hooks and methods used
   (with what each one does here), `code` = the key lines →
3. one **theory box** at the end: the idea behind the code in 2-5 numbered points, in plain words.

See `public/example.en.json` (restaurant: admin, waiter, cook → role code → code theory).

## 3. How to write
- Write in the user's language. Explain like out loud to a friend: short sentences, no jargon.
  If a term is unavoidable, explain it in a few words.
- `title`: 2-5 words. `short`: one line. `what`: 1-4 sentences. `why`: 1-2 sentences.
- No code by default. Add `code` only when the code itself is the point (a key line, a fix), max 5 lines
  (max 10 in a code or theory box), with `codeNote` saying what it means. Never paste whole files.
- `files[].path` is relative to the project folder. Add `lines` ("12-30") when the point is a specific place in the file.
  Only list files you actually read or changed: they are checked.
- `status`: `done`, `problem` (something broke or was fixed) or `skipped`. Be honest.
- Every `id` is unique: `root`, then `a1`, `a2`, `a11`, `a12`...

## 4. Format
```json
{
  "project": "folder name",
  "title": "short task name",
  "date": "YYYY-MM-DD",
  "request": "what the user asked, one sentence",
  "root": {
    "id": "root",
    "title": "Main idea",
    "short": "one line",
    "what": "the result",
    "why": "why it was needed",
    "status": "done",
    "children": [
      {
        "id": "a1",
        "title": "Part of the work",
        "short": "one line",
        "what": "what I did",
        "why": "why",
        "files": [{ "path": "src/file.js", "lines": "12-30", "note": "what is in it" }],
        "uses": [{ "name": "useState", "note": "what it does here" }],
        "code": "optional, max 5 lines",
        "codeNote": "optional",
        "status": "done",
        "alsoFrom": ["optional: ids of other boxes that also lead here"],
        "children": []
      }
    ]
  },
  "links": [{ "from": "a1", "to": "a2", "label": "why they are connected" }]
}
```

## 5. Show it
1. Save the JSON to a temp file (not into the user's project).
2. Run `node <APP_DIR>/scripts/add-session.mjs <path-to-json> --project <project folder>`.
   It checks the format AND that every file in `files` exists in the project and every `lines` range fits.
   On errors it prints what is wrong: fix the map (never the check) and run again.
   Use `--no-check` only when the work was not in a project folder.
3. It prints two paths: the map's own HTML file and `~/.explain-maps/index.html` with all maps.
   Open the map's HTML in the browser (Windows: `start "" "<path>"`, macOS: `open "<path>"`, Linux: `xdg-open "<path>"`).
   No server is needed. The file can be sent to another person.
4. Reply in 1-2 lines: the map is open, how many boxes, click a box to read its explanation.
   Do not repeat the explanations in chat.

To delete a map: `npm --prefix <APP_DIR> run remove -- <part of its file name>`.

`<APP_DIR>` is the folder that contains this file.
