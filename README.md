# 🧮 Mathzilla — Your Friendly Math Buddy

A kid-friendly AI math tutor. Type a sum or an equation and Mathzilla solves it
**step by step** — and teaches **quick mental-math tricks** to do it fast in your head.

- ✅ Order of operations, brackets, powers, ×, ÷, +, −
- ✅ Linear equations in one variable (e.g. `2x + 3 = 7`)
- ✅ A "Quick trick" 💡 on each step (×5 = ×10 then halve, bridging through 10, squaring numbers ending in 5, and more)
- ✅ Runs 100% in the browser — no server, no API key, no data leaves the device

## Run it locally

```bash
npm install
npm run dev        # open the printed http://localhost:5173 link
```

## Build for launch

```bash
npm run build      # outputs a static site to dist/
npm run preview    # preview the production build locally
```

The `dist/` folder is a plain static site — host it anywhere:

| Host | One-liner |
|------|-----------|
| Netlify | `npx netlify deploy --prod --dir=dist` |
| Vercel | `npx vercel deploy --prebuilt` (build dir `dist`) |
| GitHub Pages | push `dist/` to a `gh-pages` branch |
| Any static host | upload the contents of `dist/` |
| Quick local share | `npx serve dist` |

> If you deploy under a sub-path (e.g. `example.com/mathzilla/`), set
> `base: "/mathzilla/"` in `vite.config.ts` and rebuild.

## How it works

- `src/math/tokenizer.ts` — turns the text into tokens (handles `2x`, `×`, `÷`)
- `src/math/parser.ts` — recursive-descent parser → AST with correct precedence
- `src/math/evaluator.ts` — reduces the expression one operation at a time
- `src/math/equation.ts` — solves linear equations and narrates each move
- `src/math/mental.ts` — picks a concrete mental-math shortcut per step
- `src/App.tsx` — the playful UI with the step-by-step reveal
