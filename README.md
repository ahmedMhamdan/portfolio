# [Ahmed Hamdan](https://ahmedhamdan.pages.dev/)

Portfolio of **Ahmed Hamdan**: cybersecurity graduate and full-stack developer (Laravel + React).

The site is a radio. Turn the dial on the left to tune between five bands (Me, Work, Security, Poetry, Contact); the LED wall on the right answers the signal, and the music plays through the radio.

## Stack

[Astro](https://astro.build) 7 generates static pages in [English](https://ahmedhamdan.pages.dev/) and [Arabic](https://ahmedhamdan.pages.dev/ar/). The radio uses TypeScript, Canvas 2D and Web Audio.

## Develop

```sh
npm ci
npx astro dev --background   # http://127.0.0.1:4321
npm run check
npm test
npm run build
```

## Publish

Cloudflare Pages serves the site at **https://ahmedhamdan.pages.dev/**. It builds the `main` branch of this repository on request. GitHub Actions runs CI independently. The previous GitHub Pages address remains available for older links.

1. Push the reviewed changes to `main`. Leave automatic production and preview deployments disabled.
2. Request a production build of `main` in the Cloudflare Pages project `ahmedhamdan`. The [Pages API](https://developers.cloudflare.com/api/resources/pages/subresources/projects/subresources/deployments/methods/create/) accepts a multipart `branch=main` field at `POST /accounts/{account_id}/pages/projects/ahmedhamdan/deployments`.
3. Check the live home pages in both languages and try seeking in a song. To roll back, select a previous successful production deployment in Cloudflare Pages and choose **Rollback to this deployment**.

Cloudflare uses Node 24, refuses `placeholder: true` under `src/content/`, runs the checks, tests and build, and publishes `dist/`. Its [audio function](functions/audio/%5Bfile%5D.ts) handles browser requests for part of a static song. All other files are served directly. Use a clean Git build for publishing because local builds can include private, ignored audio.

Docs for contributors and coding agents: [`AGENTS.md`](AGENTS.md), [`docs/`](docs/README.md).

## Credits

- Seven-segment fonts: [DSEG](https://www.keshikan.net/fonts-e.html) by keshikan, SIL Open Font License 1.1 (`public/fonts/DSEG-LICENSE.txt`).
- Barlow Semi Condensed by Jeremy Tribby, SIL Open Font License 1.1, via Fontsource.
