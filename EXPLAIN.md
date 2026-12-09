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
- Their `children` = concrete actions. Max 3 levels below the root. Max 5 children per box.
- `links` (optional) = a dashed line between two boxes in DIFFERENT branches when one caused or depends on the other. Not between a box and its own child (the arrow already shows that).

## 3. How to write
- Write in the user's language. Explain like out loud to a friend: short sentences, no jargon.
  If a term is unavoidable, explain it in a few words.
- `title`: 2-5 words. `short`: one line. `what`: 1-4 sentences. `why`: 1-2 sentences.
- No code by default. Add `code` only when the code itself is the point (a key line, a fix), max 5 lines,
  with `codeNote` saying what it means. Never paste whole files.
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
        "files": ["src/file.js"],
        "code": "optional, max 5 lines",
        "codeNote": "optional",
        "status": "done",
        "children": []
      }
    ]
  },
  "links": [{ "from": "a1", "to": "a2", "label": "why they are connected" }]
}
```

## 5. Show it
1. Save the JSON to a temp file (not into the user's project).
2. Run `node <APP_DIR>/scripts/add-session.mjs <path-to-json>`. It checks the file and saves it to the user's `~/.explain-maps`; fix errors and run again.
3. If `http://localhost:5180` does not answer: `npm --prefix <APP_DIR> install` (only if `node_modules` is missing),
   then start `npm --prefix <APP_DIR> run dev` in the background (port 5180 is set in the app).
4. Open `http://localhost:5180` in a browser. The newest session opens first.
5. Reply in 1-2 lines: the map is open, how many boxes, click a box to read its explanation.
   Do not repeat the explanations in chat.

`<APP_DIR>` is the folder that contains this file.
