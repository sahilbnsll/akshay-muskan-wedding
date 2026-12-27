# This project

Read `docs/HANDOVER.md` first (the couple's standing rules and where everything lives), then `docs/NEXT_STEPS.md` (what is done and what comes next). Keep both up to date.

- One long page; no separate routes. Never use the word "royal".
- No RSVP: guests send wishes, and all of them hang on the wishing wall. Never put made-up wishes on it.
- No turban, veil or maang tikka on the characters. Keep their original faces.
- Never invent times, addresses, numbers or names.
- One task at a time, no helper agents. Push every small working change to `master`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
