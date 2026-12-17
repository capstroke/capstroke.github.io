# Contributing

Thanks for having a look! Missing keys, new themes, fixes and typos are all welcome.

For anything bigger, please open an issue first, so you don't spend an evening on something that
doesn't fit.

## Setup

You need Node.js 24.2 or newer and [pnpm](https://pnpm.io).

```sh
pnpm install
pnpm generate # writes all images to dist/, open dist/index.html to see them
pnpm check    # types, lint, formatting and tests
```

`pnpm format` fixes the formatting for you.

## Add a theme

A theme is one file and needs no code.

1. Copy `themes/greenhouse.json` and rename it. The file name and the `id` inside must match.
2. Change the colors. `base` is for letters, `modifier` for keys like Shift, `accent` for Enter and
   the mouse. `edge` is the outline. A second set of colors called `dark` is optional, see
   `themes/proof.json`.
3. Run `pnpm generate` and look at the result in light and dark mode.
4. Add the theme to the README.

The tests tell you if a text is too hard to read or an outline disappears on GitHub's light or dark
background. Please don't name a theme after a company or a keycap set you can buy.

## Add a key

1. Add it to `keys` in `packages/core/src/vocabulary.ts`. Choose its name by the rules under
   [Names](README.md#names) in the README. Make the key as wide as the smallest quarter unit that
   leaves 4 px after its label, and give keys of one family the same width (all F keys, for
   example). `pnpm check` tells you when a label needs a wider key.
2. If a letter doesn't exist yet, draw it in `packages/core/src/lettering.ts`. Each one is a single
   line, and the comment at the top explains the size.
3. Add the name to its topic in `singles` in `scripts/images.ts`, and to the same row of the table
   in the README. A new topic also goes into `planned` in `test/page.test.ts`, which sets the order
   of the topics.
4. Run `pnpm test -u` to save the new images for comparison, then look at them.

Please don't use company logos, such as the Windows or PlayStation symbols.

## Pull requests

- Keep each one to a single topic.
- If an existing image changes, say why. Other people already use these links.
- The `preview` check makes a picture of all keys and themes. Open the check and click on Summary to
  see yours. You have to be logged in.
- The first checks wait until I approve them. That is a security setting and has nothing to do with
  you.

Your code is published under the [MIT license](LICENSE) and the images made with it under
[CC0](LICENSE-IMAGES), like the rest of the project.

Found a security problem? Please read [SECURITY.md](SECURITY.md) and don't open a public issue.
