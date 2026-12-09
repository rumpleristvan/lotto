# Notes for Claude

- UI text is Hungarian; code and comments are English.
- Keep the generation logic equivalent to the original programs in tools/ (draw, redraw on duplicate, repeat per ticket and keep the last draw). The repetition field is mandatory (user decision).
- No extra features (no odds, no ticket checking, no custom games) unless the user asks.
- Run `npm run typecheck && npm test && npm run build` before pushing; bump the cache name in public/sw.js for UI releases.
