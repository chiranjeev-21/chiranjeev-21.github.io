# Personal Universe deployment

Production: **https://chiranjeev-21.github.io/**

Source: **https://github.com/chiranjeev-21/chiranjeev-21.github.io**

The original `chiranjeev-21/ME` repository and its Vercel configuration are
preserved. Production updates now belong in the user-site repository above.
GitHub Pages requires `<username>.github.io` for a root site; `chiranjeev.github.io`
would require ownership of the GitHub account `chiranjeev`. No paid domain or
Vercel service is needed for the current address.

## Automatic deployment

`.github/workflows/pages.yml` installs dependencies on Node 24, lints, tests,
and runs `npm run build:pages`. GitHub Actions uploads `dist` and deploys it to
the `github-pages` environment. Repository **Settings > Pages > Source** must
be **GitHub Actions**.

Pushes to `main`, manual **Actions > Deploy portfolio to GitHub Pages > Run
workflow**, and the daily 06:17 UTC schedule trigger deployment. Scheduled runs
refresh repository metadata without rebuilding on every visitor request.
GitHub may disable schedules after 60 days without repository activity; a push
or manually re-enabling the workflow restores them.

## Static GitHub feed

Pages cannot run the former Vercel function. `scripts/build-pages.cjs` runs
the existing public-repository handler at build time and writes
`dist/api/github-pinned.json`. Only public metadata is emitted; the built-in
Actions token stays in the build environment and is never shipped to browsers.
Exact public pins are preferred when accessible; recent public repositories
remain the keyless fallback. The UI shows the snapshot refresh timestamp.
If GitHub is unavailable, the build fails and the last working deployment stays
online rather than publishing an empty feed.

Development and ordinary Vercel builds retain `/api/github-pinned`.
The `github-pages` Vite mode requests `/api/github-pinned.json`.

## Direct routes and assets

The Pages build emits real `index.html` entry points for the Playbox, all project
and note routes, repository dossiers in the snapshot, and legacy `/world/*`
links. This makes direct visits and refreshes return HTTP 200 after Pages'
normal directory redirect. `404.html` loads the app for unknown paths, including
dossiers added since the last snapshot; genuinely unknown routes retain the
app's not-found view. Unknown paths still have an HTTP 404 status.

Assets, fonts, textures, and the original resume remain root-relative.
`.nojekyll` prevents Jekyll processing.

## Local verification

```powershell
npm run lint
npm test
npm run build:pages
npm run preview
```

Node 24+ is required for native TypeScript loading in the Pages script and tests.
`npm run build` remains the ordinary Vite build for development or Vercel.
