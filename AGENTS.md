# IGDMA Project – AI Agent Instructions

1. **Read Project Docs First:** Before modifying or writing any code, read `PROJECT_CONTEXT.md` and `DEVELOPMENT_GUIDE.md` in full.
2. **Follow Existing Architecture:** Respect the established `src/` App Router structure, `@/*` import alias, naming conventions, Tailwind CSS setup, and TypeScript strict mode. Do not install unnecessary packages.
3. **One Task at a Time:** Implement only the requested task cleanly and completely. Do not build future milestones or unrelated features unprompted.
4. **Never Fabricate Business Information:** Never invent testimonials, results, clients, certifications, company history, statistics, or team profiles. Keep appropriate content editable through the CMS.
5. **Test Every Change:** Run `npm run lint`, `npm run typecheck`, and `npm run build` (and verify the running app when UI/routes change) before reporting a task complete.
6. **Protect Secrets:** Never hardcode, log, print, or commit API keys, passwords, tokens, database credentials, or `.env*` files.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
