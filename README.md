# Moss and Lichens Labs | Dosha Quiz

Find your Ayurvedic Dosha in about 7 minutes.

Ayurveda is India's traditional system of wellbeing. It says each of us has a mix of three energies, called **Doshas**: Vata, Pitta and Kapha. This quiz asks 18 questions and then shows you which Dosha (or Doshas) is strongest in you, with food and daily habits that suit you.

- **Two tests:** a Teen test for ages 13 to 17, and an Adult test for 18 and older.
- **One-page result** that you can print or save as a PDF.
- **Private:** no account, no tracking, no cookies. Your answers never leave your browser.

> This quiz is for education and fun. It is not a medical diagnosis. Teens should use the suggestions only together with a parent or guardian. Adults should check with a doctor or dietician before changing their diet.

## How the quiz works

### 1. Start

Read a short introduction and press **Start**.

<img src="docs/screenshots/1-welcome.png" alt="Welcome screen with a short introduction to Ayurveda and a Start button" width="300">

### 2. Choose your test

Pick the Teen test or the Adult test. The quiz never asks for your age or birthday.

<img src="docs/screenshots/2-choose-test.png" alt="Test choice screen with 'I am 13 to 17' and 'I am 18 or older' buttons" width="300">

### 3. Answer 18 questions

Each question has a short hint about what to think of, and four answers. Pick the one that fits you best and press **Next**. The bar at the top shows how far you are. You can press **Back** at any time to change an answer.

<img src="docs/screenshots/3-question.png" alt="Question 7 of 18, 'What are you like in class?', with four answers to choose from" width="300">

### 4. See your result

Your result fits on one page. It has four parts:

1. **What are Doshas?** A short explanation and a table of the three Doshas.
2. **Your Dosha:** your type (for example "You are Pitta-Kapha"), a bar with your three percentages, and what that type means.
3. **Food and habits that help:** what to eat more of, what to eat less of, and daily habits. The Teen test adds tips for school life.
4. **Before you change anything:** a reminder to talk to a doctor (and, for teens, a parent or guardian) before changing your diet.

At the bottom you can **Retake** the quiz, **Switch** to the other test, **Print / Save PDF**, or **Share** your type. Sharing sends only your type and a link to the quiz, never your answers.

<img src="docs/screenshots/4-result.png" alt="Result page for a Pitta-Kapha teen, with the Dosha table, percentage bar, descriptions, food and habit advice, and buttons" width="700">

**Print / Save PDF** gives you the same result on one page, with the logo at the top and a margin on every side.

<img src="docs/screenshots/5-printed-result.png" alt="The printed result on one A4 page, with the Moss and Lichens Labs logo at the top" width="500">

### How your type is worked out

Each answer gives one point to Vata, Pitta or Kapha, so the three scores add up to 18. Every question has one answer for each Dosha plus a second answer for one of them, so you cannot simply pick "the Vata answer" each time.

- If all three scores are within 2 points of each other, you are **Tridoshic** (all three are balanced).
- Otherwise, if your top two scores are within 2 points, you have **two strong Doshas**, for example Vata-Pitta.
- Otherwise, you are **mostly one Dosha**.

## Run your own copy with Docker

The quiz comes as a ready-made Docker image. It is a small web server that serves the quiz pages. It needs no database and stores nothing.

You need [Docker](https://docs.docker.com/get-docker/) installed.

### Start it

```sh
docker run -d --name dosha -p 8080:8080 --restart unless-stopped ghcr.io/ranjithvenkatesh/dosha:main
```

Then open **http://localhost:8080** in your browser.

To use a different port, change the first number. For example, `-p 3000:8080` serves the quiz at http://localhost:3000.

### Stop, update or remove it

```sh
docker stop dosha        # stop
docker start dosha       # start again

# update to the newest version
docker pull ghcr.io/ranjithvenkatesh/dosha:main
docker rm -f dosha
docker run -d --name dosha -p 8080:8080 --restart unless-stopped ghcr.io/ranjithvenkatesh/dosha:main
```

### With Docker Compose

Save this as `compose.yaml`:

```yaml
services:
  dosha:
    image: ghcr.io/ranjithvenkatesh/dosha:main
    ports:
      - "8080:8080"
    restart: unless-stopped
```

Then run `docker compose up -d`. To update later, run `docker compose pull && docker compose up -d`.

To update automatically every 15 minutes on a server, use the script and systemd timer in [`deploy/`](deploy/README.md).

### Which version to use

| Tag                         | What you get                                                |
| --------------------------- | ----------------------------------------------------------- |
| `main`                      | The latest version. It changes every time the code changes. |
| `1.0.0` (and other numbers) | A fixed release. It never changes. Best for a stable setup. |
| `latest`                    | The newest numbered release.                                |

The image works on normal PCs and servers (amd64) and on ARM machines such as a Raspberry Pi 4 or Apple Silicon Mac (arm64).

### Putting it on the internet

The container serves plain HTTP on port 8080. To put it on a public website, run it behind a web server or proxy that handles HTTPS, such as Caddy, nginx or Traefik, and send traffic to port 8080. The container has a health check at `/healthz`.

### Serve it under a subpath

You can serve the quiz at a subpath, such as `https://example.com/dosha-quiz/`, without changing the image. All links inside the quiz are relative, and the container works whether your proxy removes the subpath or passes it through.

Two things to get right:

- **Keep the slash at the end** of the address: `/dosha-quiz/`, not `/dosha-quiz`. Have your proxy redirect the address without the slash to the one with it.
- **Send the whole subpath** to the container, not just the page itself.

nginx:

```nginx
location = /dosha-quiz { return 301 /dosha-quiz/; }
location /dosha-quiz/ {
    proxy_pass http://localhost:8080/;   # the slash at the end removes /dosha-quiz
}
```

Caddy:

```caddy
example.com {
    redir /dosha-quiz /dosha-quiz/
    handle_path /dosha-quiz/* {
        reverse_proxy localhost:8080
    }
}
```

Traefik (Docker labels):

```yaml
labels:
  - traefik.http.routers.dosha.rule=Host(`example.com`) && PathPrefix(`/dosha-quiz`)
  - traefik.http.routers.dosha.middlewares=dosha-strip
  - traefik.http.middlewares.dosha-strip.stripprefix.prefixes=/dosha-quiz
  - traefik.http.services.dosha.loadbalancer.server.port=8080
```

If the page loads but stays blank, open the browser's developer tools and look at the Network tab. Files that fail to load show which address the proxy is not forwarding.

### Build the image yourself

```sh
git clone https://github.com/ranjithvenkatesh/dosha.git
cd dosha
docker build -t dosha .
docker run -d --name dosha -p 8080:8080 dosha
```

## Try it on your computer without Docker

You need [Node.js](https://nodejs.org/) version 22.12 or newer.

```sh
git clone https://github.com/ranjithvenkatesh/dosha.git
cd dosha
npm ci
npm run dev
```

Then open **http://localhost:5173**. The page reloads by itself when you change a file.

## Run the tests

```sh
npm test            # quick checks: scoring, content and reading level
npm run lint        # code style
npm run typecheck   # type checks
npm run build       # checks the quiz text, then builds the site into dist/
```

The browser tests click through the whole quiz in Chrome, Firefox, Safari, phones and a tablet. They also check accessibility, printing on one page and privacy.

```sh
npx playwright install --with-deps   # first time only: downloads the browsers
npm run test:e2e                     # run all browser tests
npx playwright test --project=chromium   # only Chrome, faster
npx playwright show-report           # open the report in your browser
```

To test a running Docker container instead, start it as shown above, then run:

```sh
BASE_URL=http://localhost:8080 npm run test:e2e
```

Every pull request runs all of these tests on GitHub. You can see the results under the repository's **Actions** tab. Changes that only touch Markdown files or the `docs/` folder skip the tests and don't publish a new image.

## Change the quiz text

All the words in the quiz (questions, answers, result text) are in the [`content/`](content) folder as JSON files. You can change them without touching any code. See [content/README.md](content/README.md) for how the files are laid out. The build checks the files and tells you exactly what is wrong if something is missing.

## For developers

| Path                       | What                                                                                               |
| -------------------------- | -------------------------------------------------------------------------------------------------- |
| `content/`                 | All quiz text, as JSON.                                                                            |
| `src/content/`             | Content schema (Zod), validation and readability helpers.                                          |
| `src/scoring/`             | The scoring engine and result naming.                                                              |
| `src/state/`               | Quiz state: screens, answers and the shuffled answer order.                                        |
| `src/components/`          | Screens: welcome, test choice, question, result.                                                   |
| `tests/unit/`              | Vitest tests.                                                                                      |
| `tests/e2e/`               | Playwright tests: quiz flow, print, share, accessibility (axe), devices, privacy.                  |
| `Dockerfile`, `nginx.conf` | The published image: nginx as a non-root user on port 8080, with a strict Content-Security-Policy. |
| `.github/workflows/`       | `ci.yml` runs on every pull request; `publish.yml` publishes the image from `main` and `v*` tags.  |

To make a release, tag `main` with a version such as `v1.0.0` and push the tag. GitHub then publishes the `1.0.0`, `1.0` and `latest` images.

Built with React, TypeScript and Vite.

- Specification: https://mossandlichens.atlassian.net/wiki/spaces/DOSHA/pages/5537794/Dosha+Quiz+Specification
- Implementation plan: https://mossandlichens.atlassian.net/wiki/spaces/DOSHA/pages/5668865/Dosha+Quiz+Implementation+Plan
