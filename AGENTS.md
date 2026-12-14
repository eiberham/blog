# AGENTS.md

## Project
Personal tech blog. Fix bugs, add features, and improve SEO or performance without breaking routes, metadata, or how posts are published.

- **Framework:** Next.js 16 (App Router), React 19
- **Language:** TypeScript (`strict: true`). Import app code with the `@/*` alias (repo root).
- **Styling:** Tailwind CSS v4 in `app/globals.css`, plus shadcn/ui (`components/ui`, New York style, Lucide icons). `app/posts/page.module.css` is the only CSS module; match the styling already used in the file you touch.
- **Content:** Markdown posts with YAML frontmatter in the `content/` git submodule. Rendered with `next-mdx-remote-client`.
- **Package manager:** pnpm. Never use npm, Yarn, or Bun.

## Commands
Run these with pnpm:

- `pnpm install` — install dependencies
- `pnpm dev` — dev server (Turbopack)
- `pnpm build` / `pnpm start` — production build and server
- `pnpm lint` — ESLint
- `pnpm test` — Jest in watch mode (Testing Library, snapshots under `tests/components`)

The lockfile is `pnpm-lock.yaml`. Do not create or update `package-lock.json` or `yarn.lock`.

## Layout
Stay inside these boundaries.

```text
├── app/
│   ├── page.tsx              # Home feed
│   ├── posts/page.tsx        # Archive grouped by year
│   ├── [slug]/               # Post page and layout
│   ├── api/chat/route.ts     # Streaming chat (home UI is commented out)
│   ├── layout.tsx            # Root layout, Geist fonts, header/footer
│   ├── globals.css           # Tailwind, theme tokens, layout utilities
│   └── not-found.tsx
├── components/
│   ├── ui/                   # shadcn primitives; add via the existing setup
│   ├── header/ footer/ post-item/ tags/ chat/ chat-input/
├── content/                  # Git submodule. One folder per post.
├── lib/
│   ├── posts.ts              # Read, filter drafts, sort posts
│   └── utils.ts              # `cn()` for Tailwind class names
├── utils/                    # Reading time, group by year/tag, Post types
├── mdx-components.tsx
├── tests/components/         # Jest + Testing Library
└── .agents/skills/           # Shared agent skills (add new ones here)
```

There is no `lib/seo.ts`, `types/` root, or `components/blog/` directory. Put new post-loading logic in `lib/posts.ts`, shared post types in `utils/types`, and UI next to the component it belongs to.

## Content
`content/` is the submodule at `https://github.com/eiberham/content.git`. Edits inside it belong to that repo. A parent-repo commit only moves the submodule pointer.

Each post is `content/<slug>/index.md`. Frontmatter fields in use: `slug`, `date`, `title`, `description`, `duration`, `category`, `tags`, `status` (`published` or `draft`). `getAllPosts` drops drafts. Images may sit beside `index.md`.

Home (`/`) lists posts through `getAllPosts`. `/posts` groups that same data by year. `/[slug]` loads one post with `getPostBySlug` and renders the body with `MDXRemote`.

## Skills
Add shared skills under `.agents/skills/<skill-name>/SKILL.md` so any agent that reads this repo can find them. One skill per directory. Keep scripts, examples, and assets inside that directory and refer to them with relative paths.

```markdown
---
name: skill-name
description: What it does and when to use it, in third person.
---
```

- `name`: lowercase letters, numbers, and hyphens, max 64 characters.
- `description`: what the skill does and which requests should trigger it.
- Read and follow a skill only when the user's request matches that description.
- Write skills in client-neutral language. Do not name Cursor- or Codex-specific tools in `SKILL.md`.
- Cursor-only rules and local editor config stay in `.cursor/`. Do not put project skills in `~/.cursor/skills-cursor/`.

## Constraints
- Use pnpm for every install and script. Do not run `npm`, `yarn`, or `bun`.
- Never commit secrets, decrypted secrets, or generated `.env` files.
- Do not invent a second posts loader, styling system, or component library.
- Preserve draft filtering, slug paths, and the `content/` submodule boundary.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
