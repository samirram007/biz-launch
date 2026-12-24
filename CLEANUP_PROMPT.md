# Clean up the unused markdown prompt files in this repo

Candidates (check only these):

- FREEBUFF_MASTER.md
- FREEBUFF_COMMUNITY_FRONTEND.md
- FREEBUFF_COMMUNITY_BACKEND.md
- FREEBUFF_COMMUNITY_SOCIAL.md
- FREEBUFF_UI_MOTION.md
- FREEBUFF_UI_MOTION_BUILD.md
- UI_MOTION_RESEARCH.md
- UI_MOTION_TASKS.md
- BUILD_PROGRESS.md

Never delete or edit (except knowledge.md, as described in Step 2):

- AGENTS.md, knowledge.md, README.md
- apps/api/AGENTS.md, apps/api/CLAUDE.md, apps/api/README.md, apps/web/README.md
- idea.md, idea-04.md, idea-05.MD (my product notes)
- anything in node_modules or vendor

## Step 1: Check. Do not delete anything yet.

For each candidate:

1. Read the whole file.
2. Search the repo, including code, configs, workflows and other .md files, for its filename. Ignore matches in this file (CLEANUP_PROMPT.md).
3. Compare the work it describes with the actual code. Do not trust ticked checkboxes alone.
4. Mark it:
   - DELETE: the work is finished, and nothing outside the DELETE list refers to it
   - KEEP: it has unfinished work, or something still in use refers to it
   - UNSURE: you cannot tell
5. Note any decision or rule in it that is not recorded anywhere else.

Show me a table: file | verdict | evidence | anything worth saving.
Then stop and wait for my approval.

## Step 2: Delete, only after I approve.

1. Copy the notes I approve into knowledge.md.
2. Confirm each approved file is committed with no uncommitted changes, so it can be recovered. If one is not, stop and tell me.
3. Remove only the approved files with `git rm`.
4. Fix any leftover references to them. If one is in a protected file, show me the change first.
5. Delete this file (CLEANUP_PROMPT.md) too.
6. Show me `git status`. Do not commit or push.
