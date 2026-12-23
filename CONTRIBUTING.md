# Contributing

Bug reports and small fixes are welcome. For a bigger change, open an issue first so we can agree on it.

1. Use the newest Node 22 or 24. The tests need a later version than the app does.
2. Run `npm install`, then `npm run dev`.
3. Follow the house rules in [CLAUDE.md](CLAUDE.md). The main ones: no comments in the code, explanations in `docs/`, and files under 200 lines.
4. Before you open a pull request, run `npm run typecheck && npm run lint && npm test && npm run build`.
5. For a change to a screen, also run `npx playwright install chromium` once and `npm run test:e2e`, and look at it at phone width.
6. Never put real client details in a test, a picture or an issue.
