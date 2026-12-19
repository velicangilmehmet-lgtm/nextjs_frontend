<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project: Books CRUD frontend (Next.js 16)

This repo is the frontend for the NestJS Books API at `C:\Users\velic\react\works\nextjs_nestjs` (default `http://localhost:3000`). It uses Next.js 16.5 (App Router), React 19, TypeScript, Tailwind CSS v4 (`@tailwindcss/turbopack`), and NextAuth v5 (Auth.js, `next-auth@5` beta).

Keep the two managed blocks above (`nextjs-agent-rules` and `nextjs-agent-upgrade`) intact. `next dev` rewrites them. Put project instructions below them.

### Commands

- `npm run dev`: Next.js dev server on port **3001** (the NestJS backend occupies 3000).
- `npm run build`: production build plus TypeScript checking.
- `npm run start`: production server on port 3001 (run `npm run build` first).
- `npm run lint`: ESLint (Next.js core-web-vitals + TypeScript config).
- There is no test runner or `test` script in this project. Verify with lint, build, and a runtime check against the running backend.

### Environment

- `.env.local` (gitignored) holds `BACKEND_URL=http://localhost:3000` and `AUTH_SECRET=<random>`.
- `.env.example` documents the same keys with placeholders.
- Never commit real secrets. `AUTH_SECRET` is required by NextAuth in production; generate it with `openssl rand -base64 32` (or `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`).
- The NestJS backend must be running for auth and books to work. It is on `PORT` 3000 by default.

### Backend contract

Base URL: `${BACKEND_URL}` (no global prefix).

- `POST /auth/register` with `{ username, password }` → `201 { access_token, token_type: "Bearer", user: { id, username } }`. Passwords: min 8 chars; usernames: 3–255 chars, unique.
- `POST /auth/login` with `{ username, password }` → `200 { access_token, token_type: "Bearer", user: { id, username } }`; `401` on bad credentials.
- `GET /auth/me` with `Authorization: Bearer <token>` → `{ id, username }`.
- `GET /books`, `GET /books/:id`, `POST /books`, `PATCH /books/:id`, `DELETE /books/:id` all require `Authorization: Bearer <token>` (Nest `JwtAuthGuard`). Book shape: `{ id: number, bookname: string, bookdescription: string }`. `DELETE` returns `204`.
- The backend does not enable CORS, so the browser must never call it directly. All browser API calls go to same-origin Next.js paths.

### Auth and API flow

- `src/auth.ts`: NextAuth v5 `Credentials` provider. `authorize()` POSTs to `${BACKEND_URL}/auth/login`, stores the backend `access_token` on the NextAuth JWT, and exposes `session.accessToken` plus `session.user.id` / `session.user.username` (session maxAge is 1 hour, matching the backend token). `trustHost: true`; sign-in page is `/login`.
- `src/app/api/auth/[...nextauth]/route.ts`: re-exports `handlers` from `src/auth.ts`.
- `src/app/api/register/route.ts`: public `POST /api/register` proxy that forwards to backend `/auth/register` and returns backend validation/conflict messages. Register page calls this, then signs in with Credentials.
- `src/app/login/page.tsx` and `src/app/register/page.tsx`: client pages using `signIn("credentials", { redirect: false })` from `next-auth/react`.
- `src/types/next-auth.d.ts`: module augmentation for `Session.accessToken`, `Session.user.id/username`, `User`, and JWT fields. Update this if you add session fields.
- `src/app/providers.tsx`: client `SessionProvider`, mounted in `src/app/layout.tsx`.
- `src/proxy.ts`: Next.js 16 Proxy (the replacement for `middleware.ts`). Wraps NextAuth `auth()`, redirects unauthenticated users to `/login`, redirects authenticated users away from `/login` and `/register`, and allows public auth pages. Matcher excludes `/api`, `_next`, favicon, and files with extensions. When adding a public page, update this logic. Do not create `middleware.ts`.
- `src/lib/books.ts`: typed fetch client (`listBooks`, `getBook`, `createBook`, `updateBook`, `deleteBook`). Every function takes the session token and sends `Authorization: Bearer <token>`; `401` throws `UnauthorizedError`, which signs the user out and redirects to `/login`.
- `next.config.ts`: rewrites `/api/books/:path*` → `${BACKEND_URL}/books/:path*`. It also enables `cacheComponents` and `partialPrefetching` and configures Tailwind via Turbopack. Keep the rewrite when changing API URLs; browser requests to `/api/books` include the Bearer header and Next forwards it.
- `src/components/books-crud.tsx`: client UI using `useSession()`, list/create/edit/delete with loading and error states. `src/app/page.tsx` renders it.

### Next.js 16 agent rules for this repo

- Before writing or changing Next.js code, read the version-matched docs in `node_modules/next/dist/docs/` (start with `llms.txt` or `docs/index.md`). APIs and file conventions differ from older Next.js versions. Prefer reading the bundled Markdown over relying on memory or the public site.
- `cacheComponents: true` is enabled. Server components/route handlers that read uncached data must follow Cache Components rules (use `<Suspense>` or `"use cache"` as documented). Build errors about uncached data or blocking prerender are actionable: follow the documented fix (the `Learn more` link points to bundled docs under `/docs/messages`).
- Do not add synchronous `setState` calls in the body of a `useEffect`; the ESLint `react-hooks/set-state-in-effect` rule is enabled. Update state inside async callbacks/promise handlers instead (see the initial load effect in `src/components/books-crud.tsx`).
- Use `src/proxy.ts`, not `middleware.ts` (Next 16 renamed middleware to Proxy).
- Tailwind v4 is imported in `src/app/globals.css` via `@import "tailwindcss"`; there is no `tailwind.config` file. Match the existing zinc/white utility styling in `books-crud.tsx` and the auth pages. Dark mode uses `prefers-color-scheme` + `dark:` classes.
- When a Next.js CLI upgrade reminder appears during `next dev` or `next build`, follow the `nextjs-agent-upgrade` block above while respecting user instructions that decline an upgrade. Do not upgrade Next.js or modify the managed blocks unless asked.
- Keep comments out of code unless the user asks for them.
- For runtime verification, start the dev server on port 3001 (`npm run dev`) and exercise the app through the Next.js origin, not the backend origin. If you create a test user in the backend database for verification, remove it afterwards.
