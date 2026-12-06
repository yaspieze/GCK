# GlitchecalKatt website

React + TypeScript + Vite, with React Router and desktop-only Lenis scrolling.

## Development
```
npm ci
npm run dev
```
Open `/GCK/` on the development server.

## Production
```
npm run build
```
The build type-checks the app and creates direct-entry pages for `/music/`, `/videos/`, `/commissions/` and `/contact/` under the `/GCK/` base path. The build also writes the compiled site to docs/. Commit that folder after each build; GitHub Pages publishes it on push. An Actions workflow template is in scripts/github-pages-workflow.yml. Move it to .github/workflows/deploy.yml and change Pages to GitHub Actions after enabling workflow permissions.

Latest video uses the public YouTube feed via rss2json with a bundled fallback thumbnail when the service is unavailable. No video embeds or API keys.

Font license notes are in `public/assets/fonts/LICENSE-NOTES.md`.
