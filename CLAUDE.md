# invoice-app — Coding Preferences

## Stack
React 19 + Vite + TypeScript + Tailwind v4 + shadcn/ui + radix-ui + lucide-react + @tanstack/react-query + zod.
Fonts: `@fontsource-variable/inter`, `@fontsource-variable/jetbrains-mono`.

## Component Rules
- **shadcn primitives are source of truth.** If shadcn has it (Button, Dialog, Input, Table, etc.), use it. Don't rebuild what shadcn ships.
- **Promote shared components.** Any custom component used in 2+ places gets lifted to a shared location. No copy-paste duplication.
- **No GOD components.** Hard cap: 200 LOC per component file. At 200, split into smaller modular pieces immediately.

## Architecture — Feature-Based
Organize by domain feature, not technical type. Each feature is self-contained with its own folders:

```
src/
├── app/                    # Providers, router, root setup
├── components/             # Cross-feature shared UI (built on shadcn)
│   └── ui/                 # shadcn primitives
├── features/
│   └── invoices/
│       ├── components/     # Feature-scoped components
│       ├── hooks/          # Feature-scoped hooks
│       ├── api/            # Queries, mutations, fetchers
│       ├── types/          # Domain types/schemas
│       ├── utils/          # Feature-scoped helpers
│       └── index.ts        # Public API barrel
├── lib/                    # Generic utilities (cn, formatters)
└── pages/                  # Route-level composition
```

Outside a feature, only import from its `index.ts`.

## Code Quality
- **Self-documenting first.** Clear names > comments. Skip comments when code reads plainly.
- **Comment the WHY for convoluted logic.** Non-obvious algorithms, workarounds, business rules → comment the reason, not the mechanics.
- **No magic values.** Extract to constants files grouped by domain.
- **Strict TypeScript.** No `any`. Prefer interfaces/types at module boundaries.
- **Hooks for logic, components for UI.** Custom hooks isolate state/side effects from rendering.

## Punctuation
- Use `-` (hyphen). Never em dashes.

## Workflow
- Prefer editing existing files over creating new ones.
- Don't create README/docs unless asked.
- Test UI in browser before claiming done.

## Big Tasks - Parallel Agent Delegation
- Break complex work into independent chunks.
- Delegate chunks to subagents and run them **in parallel** (single message, multiple Agent calls). Never sequentially when work is independent.
- After each completed chunk, write a git commit (Conventional Commits style, short subject, body only when "why" is non-obvious).

## Commits - Mandatory per Task
- **Every task ends with a commit.** No batching, no "will commit later". When a task is done, stage and commit before moving on.
- Conventional Commits style: `feat(scope): subject`, `fix(scope): subject`, `refactor(scope): subject`, `chore(scope): subject`. Subject under 70 chars, lowercase imperative.
- Multi-line body only when the *why* is non-obvious (cite the bug, the constraint, or the decision). Skip the body for routine work.
- Never amend a pushed commit. Never skip hooks (`--no-verify`).
- If multiple independent tasks land in one session, each gets its own commit.

