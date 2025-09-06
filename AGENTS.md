# Repository Guidelines

## Project Structure & Modules
- Source code: `src/` using Next.js App Router.
  - Pages/UI: `src/app/**/*.{tsx,css}` (routes under `src/app/**/page.tsx`).
  - API routes: `src/app/api/**/route.ts`.
  - Components: `src/components/` (UI primitives under `src/components/ui/`).
  - Lib/helpers: `src/lib/` (auth, supabase, utils, i18n).
  - Types: `src/types/` (includes NextAuth augmentation).
  - Utils: `src/utils/`.
- Config: `next.config.js`, `tailwind.config.ts`, `tsconfig.json` (with path aliases like `@/lib/*`).
- Supabase: `supabase/` and root `supabase-*.sql` migration utilities.
- Env examples: `.env.example`; use `.env.local` for development.

## Build, Test, and Dev Commands
- `npm run dev`: Start Next.js dev server.
- `npm run build`: Production build.
- `npm start`: Run the built app.
- `npm run lint`: ESLint checks for Next.js.
- `npm run type-check`: TypeScript correctness without emit.

## Coding Style & Naming
- TypeScript, `strict` mode on; prefer explicit types at module boundaries.
- ESLint (Next.js config). TailwindCSS for styling (`src/app/globals.css`).
- Components: PascalCase exports; filenames in `components/ui` may be lowercase (e.g., `button.tsx`).
- Routes: follow Next.js conventions (`page.tsx`, `layout.tsx`, `route.ts`).
- Imports: use aliases, e.g., `import { createClient } from '@/lib/supabase/client'`.

## Design Style & Screens
- Brand: blue–purple gradient, gray as secondary, green for success accents.
- Layout: gradient background, rounded cards, soft shadows, subtle motion; mobile‑first responsive.
- `/dashboard`: analytical look; dense but legible cards, dual‑line trends (GA4 sessions prioritized, fallback Bitly clicks), 7/14/28d toggles.
- Home: hero gradient, concise value props, unified buttons (primary dark, secondary outline).
- Components: reuse shadcn/ui; keep spacing `px-4/6`, `py-2/3`, card gaps `gap-4/6` for consistency.

## Testing Guidelines
- No test runner configured yet. When adding:
  - Unit: Jest or Vitest + React Testing Library under `src/__tests__`.
  - Name tests `*.test.ts(x)` and cover API route handlers and lib utilities.

## Commit & PR Guidelines
- Commits: use Conventional Commits style, e.g., `feat(auth): support magic links)`.
- PRs should include:
  - Clear description and linked issues (e.g., `Closes #123`).
  - Screenshots/GIFs for UI changes and a short test plan.
  - Confirm `npm run lint` and `npm run type-check` pass.

## Security & Configuration
- Never commit secrets. Populate `.env.local` from `.env.example`.
- Client-exposed vars must be prefixed `NEXT_PUBLIC_`; others remain server-only.
- Supabase and NextAuth config live in `src/lib/`—rotate keys on leaks and update example envs.

## UX Flow & Project Scope
- Navigation IA (left nav): Overview (`/dashboard`), Ideas (`/ideas`), Projects (`/projects`), Assignments (`/assignments`), Bundles (`/bundles`), Packs (`/packs`), Publish (`/publish`), Analytics (`/analytics`), Settings (`/settings`).
- Flow: Import Ideas → Bundles (copy/images) → Publish Assistant (packs) → Analytics — all scoped to the selected Project.
- Project config: landing target required (external URL or LinkHub); GA4 preferred (fallback to system ID on LinkHub); Bitly token/domain optional.
- UTM: `utm_source=<platform>`, `utm_medium=social`, `utm_campaign=<project>`, `utm_content=<pack>`; short links via Bitly at pack stage.
- Gating: no pack generation without landing; platform rules enforced (length, ratio, link policy).

## Idea Import Pattern
- Types: single box per type — URL, Text, Image. Each accepts paste/upload; show clear padding and drop zone states.
- URL: fetch oEmbed/OpenGraph; store `meta_json` with `title, description, image, summary, provider, author`.
- Text: treat pasted text as source; summarize and extract keywords.
- Image: upload to Supabase `assets` bucket; allow optional caption/alt.
- Card display: cover image (if any), title, summary (2–3 lines), source domain, project, created time; actions: “配置并生成”.
