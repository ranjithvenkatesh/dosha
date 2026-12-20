# Dosha

A Dosha quiz with two tests, Teen (13 to 17) and Adult (18+), of 18 questions each, followed by a one-page result that explains Doshas, the user's own Dosha, and the food and habits that help keep it in balance.

- Specification (Confluence): https://mossandlichens.atlassian.net/wiki/spaces/DOSHA/pages/5537794/Dosha+Quiz+Specification
- Implementation plan (Confluence): https://mossandlichens.atlassian.net/wiki/spaces/DOSHA/pages/5668865/Dosha+Quiz+Implementation+Plan
- Backlog (Jira): https://mossandlichens.atlassian.net/jira/software/projects/DOSHA/boards

The quiz is a static, browser-only app: no backend, no login, no analytics, no cookies. Answers stay in browser memory and are never stored or sent anywhere.

## Run the Docker image

Every merge to `main` publishes `ghcr.io/ranjithvenkatesh/dosha:main` (and `sha-<short>`). A release tag `vX.Y.Z` publishes `X.Y.Z`, `X.Y` and `latest`. Images are built for linux/amd64 and linux/arm64.

```sh
docker run --rm -p 8080:8080 ghcr.io/ranjithvenkatesh/dosha:main
```

Then open http://localhost:8080. The container runs nginx as a non-root user on port 8080 and has a health check at `/healthz`.

GHCR packages start private. If `docker pull` asks for a login, either run `docker login ghcr.io` with a GitHub token that has `read:packages`, or make the package public under the repository's **Packages** settings on GitHub.

To build the image yourself:

```sh
docker build -t dosha .
docker run --rm -p 8080:8080 dosha
```

## Develop

Needs Node.js 22.12 or later (CI and the image use Node 26).

```sh
npm ci
npm run dev        # dev server at http://localhost:5173
npm run lint       # ESLint and Prettier
npm run typecheck
npm test           # unit tests: scoring, content, reading level
npm run build      # validates content, then builds to dist/
npm run test:e2e   # Playwright: all browsers and devices
```

End-to-end tests build the app and run `vite preview` by default. To test a running Docker container instead, set `BASE_URL=http://localhost:8080`. To use an already installed Chromium, set `CHROMIUM_PATH`.

## Layout

| Path                       | What                                                                              |
| -------------------------- | --------------------------------------------------------------------------------- |
| `content/`                 | All quiz text, as JSON. See [content/README.md](content/README.md).               |
| `src/content/`             | Content schema (Zod), validation and readability helpers.                         |
| `src/scoring/`             | The scoring engine (`score.ts`) and result naming.                                |
| `src/state/`               | Quiz state: screens, answers, shuffled answer order.                              |
| `src/components/`          | Screens: welcome, test choice, question, result.                                  |
| `tests/unit/`              | Vitest tests.                                                                     |
| `tests/e2e/`               | Playwright tests: quiz flow, print, share, accessibility (axe), devices, privacy. |
| `Dockerfile`, `nginx.conf` | The published image.                                                              |
| `.github/workflows/`       | `ci.yml` (every pull request and push), `publish.yml` (main and `v*` tags).       |

## Scoring

Each answer adds one point to its Dosha (18 in total). Rules, checked in order: **Tridoshic** if the highest and lowest totals differ by 2 or less; **Dual** if the top two differ by 2 or less (higher named first, ties in Vata, Pitta, Kapha order); otherwise **Single**. Percentages use largest-remainder rounding so they always add up to 100.

## Release

Tag `main` with `v1.0.0` and push the tag. `publish.yml` pushes `ghcr.io/ranjithvenkatesh/dosha:1.0.0`, `:1.0` and `:latest`.
