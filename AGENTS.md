# capstroke

SVG keycaps for READMEs. `scripts/generate.ts` draws every image with `packages/core` and writes it
to `dist/`, which is published as static files.

## Commands

- `pnpm install`
- `pnpm generate`, then open `dist/index.html` to see the images
- `pnpm check` runs types, lint, formatting and tests. It must pass before every commit.
- `pnpm format` fixes the formatting.
- `pnpm test -u` updates the saved images. Look at them before you commit.

## Rules

- `packages/core` runs anywhere: no Node.js, browser or network APIs and no dependencies.
- Other people link to these images. Don't rename or remove an existing path.
- Images contain no scripts, fonts or external files and stay below 4 KB. If a test complains, fix
  the image and not the test.
- All movement stays inside `@media (prefers-reduced-motion: no-preference)`.
- To add a key or a theme, follow `CONTRIBUTING.md`.
- In workflows, pin actions to a full commit hash and give each job only the permissions it needs.
- Work on a branch and open a pull request to `main`. Use Conventional Commits.
