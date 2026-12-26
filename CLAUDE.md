## Development

Static site, no framework. `site/` holds the pages, `lib/` shared copy, `public/` files copied as-is.

- `npm run build` writes `dist/`
- `npm run dev` builds and serves `dist/` on port 4321 (rebuild after edits)

Pushing to `main` deploys to https://www.jakemaly.me through GitHub Pages.

The Acacia write-up is `site/writing/acacia.html`.
