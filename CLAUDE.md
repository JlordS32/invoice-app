# Invoice App

A self-hosted invoicing app for one business. The web app is in `src/`, the API is in `server/`, and the types both sides use are in `shared/contract.ts`.

## Stack
- Web: React 19, Vite, TypeScript, Tailwind 4, shadcn/ui, radix-ui, lucide-react, TanStack Query, zod
- API: Node 22, Express 4, better-sqlite3, Drizzle, zod
- Fonts: `@fontsource-variable/inter`, `@fontsource-variable/jetbrains-mono`, `@fontsource-variable/source-serif-4`

## Code
- No comments. Names say what the code does. Explanations go in `docs/`, which is the source of all information.
- Organise by feature: `src/features/<name>` and `server/src/features/<name>`. Outside a feature, only import from its `index.ts`.
- 200 lines per file at most. Split before that. Only `shared/contract.ts` may be longer.
- Use shadcn primitives before building your own. Anything used in two places moves to `src/components`.
- Strict TypeScript, no `any`. No magic values: name them in a constants file.
- API: routes call services, services call repositories. No SQL in routes. Check every input with zod. Throw errors from `server/src/utils/errors.ts`.
- Change `shared/contract.ts` and `docs/api.md` first when the API changes.
- Use `-`, never em dashes.

## Truth
- Never show a number, status or claim that the data does not prove. No placeholder figures and no buttons that do nothing.
- Money is whole cents on the server. One total everywhere: screen, PDF and email.
- Calendar days use the business time zone, never UTC.

## Before a change is done
1. `npm run typecheck && npm run lint && npm test && npm run build`
2. Try it in the browser, on a phone width too.
3. Update `docs/` and `CHANGELOG.md`.
4. Commit with a Conventional Commit message such as `feat(invoices): ...`. No co-author or tool lines.
