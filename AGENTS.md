# AGENTS.md

## Common rules (same in every PilcQ repo)

- Do not read the whole repository. Start with the files under "What to read first" and read more only when the task needs it.
- Search large files before reading them, and read only the relevant part.
- For bugs, find the cause first: read the failing code and every caller. For security reviews, read all related code.
- Make the smallest change that solves the task. No unrelated refactoring or new dependencies without asking.
- Run the tests before saying a change works. Say what you could not run.
- The repo is public: never commit secrets, private keys, tokens or personal data.
- Work on a branch and open a pull request. Do not push to `main`, tag or release without permission.
- Update `README.md` when behaviour, setup or files change.

## What to read first

Kulppa Labs website (www.kulppalabs.fi).

1. `CLAUDE.md` (project rules, in Finnish)
2. `README.md`
3. `src/build.js`
4. `package.json`

## Where things are

- Page content: `content/`
- Tests: `tests/`

## Test

```bash
npm test
npm run build
npm run dev
```

## Do not break

- Follow `CLAUDE.md`: versioned asset links, no cookies or external services, a presentation page for every integration.
