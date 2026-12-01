# IGDMA Development Guide

This guide documents the technical standards, architecture, workflows, testing, security practices, and deployment guidelines for the **IGDMA (`igdma.com`)** Next.js application and custom CMS.

---

## 1. Technology Stack

### Current Installed Foundation
- **Framework:** Next.js `16.4.6` (App Router, Turbopack, `cacheComponents`, `partialPrefetching`)
- **UI Library:** React `19.3.0` & React DOM `19.3.0`
- **Language:** TypeScript `^5` (`strict: true`)
- **Styling:** Tailwind CSS `4.3.3` with `@tailwindcss/turbopack` (`4.3.3`)
- **Linting:** ESLint `^9` with `eslint-config-next` (`16.4.6`, Core Web Vitals + TypeScript presets)
- **Package Manager:** `npm` (using `package-lock.json`)
- **Runtime Compatibility:** Node.js LTS (`>=20.9.0` per `package.json` `engines`; initialized and verified on Node.js `v24.22.1`)

### Planned Additions (Added Only When Needed)
- Additional packages (e.g., database ORM/driver, authentication library, animation library, validation library like Zod, rich-text editor, or test runner) must only be installed during the specific milestone task that requires them. Avoid installing speculative or unused packages.

---

## 2. Folder Architecture

### Current Repository Structure
```text
website/
├── public/                  # Static files served at "/" (images, icons, robots, etc.)
├── src/
│   └── app/                 # Next.js App Router pages, layouts, and global CSS
│       ├── favicon.ico
│       ├── globals.css      # Tailwind CSS entry & theme tokens
│       ├── layout.tsx       # Root layout and HTML shell
│       └── page.tsx         # Root homepage route ("/")
├── AGENTS.md                # Permanent instructions for AI coding agents
├── DEVELOPMENT_GUIDE.md     # Engineering standards, workflows, and deployment guide
├── PROJECT_CONTEXT.md       # Brand identity, design direction, and content rules
├── eslint.config.mjs        # Flat ESLint configuration
├── next.config.ts           # Next.js configuration (Turbopack root & CSS loader)
├── next-env.d.ts            # Auto-generated Next.js TypeScript definitions
├── package.json             # Dependencies, Node.js engine requirement, and scripts
├── package-lock.json        # Locked dependency tree
└── tsconfig.json            # TypeScript configuration ("@/*" -> "./src/*")
```

### Target Growth Architecture (As Features Are Built)
Keep code organized cleanly inside `src/` using the `@/*` import alias:
- `src/app/` — App Router routes, layouts, route handlers (`src/app/api/...`), and loading/error boundaries (e.g., public site routes and `/admin` CMS routes).
- `src/components/` — Reusable UI components, organized by domain (`ui/`, `layout/`, `sections/`, `admin/`, `motion/`).
- `src/lib/` — Server utilities, database clients, auth helpers, validation schemas, and CMS data access functions.
- `src/types/` — Shared TypeScript interfaces and type definitions.

---

## 3. Naming Conventions

- **Directories & Route Segments:** `kebab-case` (e.g., `case-studies/`, `paid-advertising/`).
- **React Component Files:** `PascalCase.tsx` (e.g., `ServiceCard.tsx`, `HeroSection.tsx`) — except special Next.js App Router files (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`, `route.ts`), which must use Next.js lowercase conventions.
- **Utility / Helper / Hook Files:** `kebab-case.ts` or `camelCase.ts` consistently (prefer `kebab-case.ts` for lib modules such as `auth-session.ts`, and `use-*.ts` for hooks such as `use-scroll-reveal.ts`).
- **Variables, Functions, Props:** `camelCase`.
- **Types, Interfaces, Components:** `PascalCase`.
- **Constants & Environment Variables:** `UPPER_SNAKE_CASE`.
- **Imports:** Always prefer the `@/*` alias for cross-folder imports inside `src/` (e.g., `@/components/HeroSection`, `@/lib/db`).

---

## 4. Coding Standards

- **Read Next.js 16 Docs First:** Next.js 16 introduces breaking changes compared to older versions. Check the local docs in `node_modules/next/dist/docs/` before implementing new Next.js APIs, caching, routing, or config options.
- **TypeScript Strictness:** Never weaken `tsconfig.json` (`strict: true`). Avoid `any`; define explicit request, response, form, and CMS model types.
- **Server vs. Client Components:** Default to React Server Components in `src/app/`. Add `'use client'` only on leaf components that genuinely need browser APIs, event handlers, React hooks, or client-side animation.
- **Small, Single-Purpose Modules:** Keep functions and components concise, readable, and free of duplicated logic. Extract shared helpers rather than copying blocks.
- **Styling & Typography:** Use Tailwind CSS utility classes and CSS theme variables in `src/app/globals.css`. Follow the IGDMA palette (white, deep navy, electric blue, black) and Poppins + Inter fonts defined in `PROJECT_CONTEXT.md`.
- **Accessibility & Motion:** Use semantic HTML (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`), proper heading hierarchy, meaningful `alt` text, keyboard focus states, and respect `prefers-reduced-motion` for animations.
- **No Fabricated Data:** Follow `PROJECT_CONTEXT.md` strictly—never invent testimonials, metrics, clients, certifications, history, or team members.

---

## 5. Security Standards

- **Secrets Management:**
  - Never commit `.env`, `.env.local`, `.env.production`, API keys, database credentials, or signing secrets to Git.
  - Keep sensitive environment variables server-only. Only prefix truly public configuration with `NEXT_PUBLIC_`.
- **CMS & Admin Panel Protection:**
  - Protect all `/admin` pages and admin API routes/Server Actions with server-side session verification and role/permission checks before reading or mutating private data.
  - Hash passwords with a strong adaptive algorithm (e.g., Argon2 or bcrypt) and store sessions in `HttpOnly`, `Secure` (in production), `SameSite=Lax` (or `Strict`) cookies.
- **Input Validation & Output Safety:**
  - Validate and sanitize all user and CMS inputs on the server (never trust client-side validation alone).
  - Use parameterized queries / ORM bindings to prevent SQL injection.
  - Escape or sanitize any rendered HTML/rich text to prevent XSS.
  - Enforce strict file type, size, and filename sanitization if media uploads are added to the CMS.
- **Rate Limiting & Error Handling:**
  - Apply rate limiting or abuse protection to login endpoints and public lead/contact forms.
  - Return safe error messages to clients without leaking stack traces, database errors, or internal paths.

---

## 6. Testing & Verification Procedures

Run these checks after every code change before considering a task complete:

1. **ESLint Check:**
   ```bash
   npm run lint
   ```
   *(On Windows PowerShell if execution policy blocks `npm.ps1`, use `npm.cmd run lint`.)*
2. **TypeScript Typecheck:**
   ```bash
   npm run typecheck
   ```
3. **Production Build Verification:**
   ```bash
   npm run build
   ```
   Confirms bundling, TypeScript compilation, static/dynamic route analysis, and CSS/font processing succeed without errors.
4. **Local Development Server Verification:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in a browser (or probe locally) and verify:
   - Affected pages return `HTTP 200` with no console or server errors.
   - Desktop and mobile responsive layouts render cleanly.
   - Interactive flows, CMS edits, and animations work smoothly.
5. **Automated Tests (When Added):**
   - When unit, integration, or end-to-end tests are introduced in later milestones, run the full relevant suite and confirm all cases pass before committing.

---

## 7. Git Checkpoint Procedures

Follow a clean, disciplined Git workflow—one task at a time:

1. **Before Starting a Task:**
   - Run `git status` to ensure the working tree is clean (or know what is pending).
   - Optionally work on a dedicated feature/task branch (e.g., `task-03-design-system`).
2. **During & After a Task:**
   - Keep changes focused strictly on the current task.
   - Run `npm run lint`, `npm run typecheck`, and `npm run build` before committing.
   - Review `git status` and `git diff` to verify no secrets, `.env*` files, temporary logs, or unrelated edits are included.
   - Preserve the `<!-- BEGIN:nextjs-agent-rules -->` block in `AGENTS.md` so `next dev` does not re-create an uncommitted diff.
3. **Commit Checkpoints:**
   - Commit at each verified milestone with clear, descriptive messages (e.g., `chore: initialize nextjs foundation`, `docs: add project context, dev guide, and agents rules`).

---

## 8. Development Milestones & Completed Tasks

### Completed Tasks
- **Task 01 — Next.js Foundation Initialization (Completed):**
  - Initialized Next.js `16.4.6` (App Router, TypeScript, Tailwind CSS `4.3.3`, ESLint, `src/` directory, `@/*` alias, `npm`) in the root workspace.
  - Configured Node.js LTS compatibility (`engines.node >= 20.9.0`), `typecheck` script, and `turbopack.root` in `next.config.ts`.
  - Verified `npm run dev` (`http://localhost:3000` returning `HTTP 200`), `npm run lint`, `npm run typecheck`, and `npm run build`.
- **Task 02 — Permanent Project Documentation & Agent Rules (Completed):**
  - Created `PROJECT_CONTEXT.md`, `DEVELOPMENT_GUIDE.md`, and updated `AGENTS.md` with permanent project instructions.

### Upcoming Milestones (Not Yet Implemented)
- **Milestone 1 — Design System & Core Layout:** Brand palette tokens, Poppins & Inter fonts, animated header/footer navigation, and motion primitives.
- **Milestone 2 — Public Agency Pages:** Animated homepage, core service pages (8 services), agency overview/process sections, and contact/inquiry pages.
- **Milestone 3 — Database & CMS Authentication:** Schema design, database connection, secure admin login, and session middleware.
- **Milestone 4 — Custom CMS Admin Panel:** Protected `/admin` dashboard to manage services, pages, insights/blog, media, inquiries, and SEO metadata.
- **Milestone 5 — SEO, Performance & Production Readiness:** Sitemap, metadata, schema markup, security audit, and cPanel deployment setup for `igdma.com`.

---

## 9. Deployment Considerations for Shared cPanel Hosting

Deploying a Next.js agency website **with a custom CMS admin panel** on shared cPanel hosting requires special planning because shared hosting differs from platforms like Vercel:

1. **Do NOT Use Static Export (`output: 'export'`):**
   - Static export only generates static HTML/CSS/JS files and **cannot** run Next.js API routes, Server Actions, server-side authentication, or dynamic CMS updates.
   - Because IGDMA includes a custom CMS admin panel, the app requires a **Node.js server environment**.
2. **Use cPanel's "Setup Node.js App" (Phusion Passenger / Node Application Manager):**
   - Confirm the shared hosting plan supports Node.js (`>=20.9.0` LTS) and exposes **"Setup Node.js App"** in cPanel.
   - Select the matching Node.js LTS version in cPanel before installing or starting the app.
   - Some cPanel Passenger setups expect a `server.js` entry file (wrapping Next.js custom server or `next start`) and bind to the `PORT` provided by Passenger—plan and test a compatible startup script before go-live.
3. **Build Memory Limits on Shared Hosting:**
   - `next build` can exceed the RAM limits of shared cPanel accounts.
   - If running `npm run build` on the server fails due to memory limits, build in CI or locally on a matching platform/Node version (or configure `output: 'standalone'` when ready for deployment) and upload the build artifacts rather than building inside low-RAM shared hosting.
4. **Environment Variables & Secrets:**
   - Configure production environment variables (`DATABASE_URL`, auth secrets, domain URL `https://igdma.com`, SMTP credentials) inside cPanel's Node.js App environment settings—never commit `.env` files to the repository.
5. **Database & Media Persistence:**
   - Use a persistent database supported by your hosting (e.g., cPanel MySQL/MariaDB, PostgreSQL, or an external managed database). Avoid storing critical CMS media or databases inside `.next/` or temporary folders that get replaced on redeploy.
   - Set up regular database and uploaded-media backups in cPanel.
6. **Caching & Revalidation:**
   - Because `next.config.ts` enables `cacheComponents`, ensure CMS updates trigger proper cache invalidation (`revalidatePath` / `revalidateTag`) so edits made in `/admin` appear promptly on `igdma.com`.
7. **Domain, HTTPS & Reverse Proxy:**
   - Point `igdma.com` and `www.igdma.com` to the cPanel account, enable AutoSSL / Let's Encrypt HTTPS, and enforce HTTPS redirects so admin logins and CMS sessions are always encrypted.

