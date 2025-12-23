# MCP Design System (scaffold)

This repository is a minimal scaffold for a React-based design system built with Vite + TypeScript.

Quick start

1. Install dependencies:

```bash
cd /Users/eduvecino/Documents/SEAT_CODE/mcp-design-system
npm install
```

2. Run dev server:

```bash
npm run dev
```

Open `http://localhost:5173`.

What this scaffold contains

- `src/styles/tokens.ts` — central design tokens.
- `src/theme/ThemeProvider.tsx` — simple theme application using CSS variables.
- `src/components/Button` — basic `Button` component and styles.
- `src/components/Input` — basic `Input` component and styles.
- `src/App.tsx` — demo page showing components and theme toggle.

Next steps (suggestions)

- Add Storybook for component-driven development.
- Add unit and visual tests (Jest + Testing Library, Chromatic).
- Expand tokens and create a token transform pipeline.
- Publish components as an npm package or monorepo package.

Importing Figma styles

 - Copy `.env.example` to `.env` and set `FIGMA_TOKEN` and `FIGMA_FILE_KEY`.
 - Run the script to pull styles from Figma and merge them into `mcp.json`:

```bash
npm run figma:pull
```

 - The script will add a top-level `figmaStyles` key to `mcp.json` containing extracted color and text tokens (best-effort).

Converting to TypeScript tokens

 - After pulling styles, run:

```bash
npm run tokens:generate
```

 - That creates `src/styles/mcp.ts` exporting `figmaColors`, `figmaText`, and a default token object. Import it from your code:

```ts
import tokens from './styles/mcp'
console.log(tokens.colors)
```

Notes:

 - The script attempts to fetch style node documents from Figma and extract SOLID fills and some text style fields. It falls back to storing raw style metadata if values are not available.
 - If you want more advanced token transforms (scales, spacing, aliases), extend `scripts/figma-pull.js`.
