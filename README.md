# fangchunjia-web

Portfolio site for designer Chunjia Fang: React Router (framework mode, SSR) on a Cloudflare Worker, content from Sanity, video from Mux.

## Develop

```sh
npm install
npm run dev        # http://localhost:5173
```

Before committing, `npm run typecheck` and `npm run build` should pass. A pre-commit hook formats staged files with Prettier and runs the typecheck.

## Deploy

Cloudflare Workers Builds deploys on push. Its settings (Worker → Settings → Build), as the [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) and [Previews](https://developers.cloudflare.com/workers/previews/get-started/) guides set them up:

| Setting         | Value                  |
| --------------- | ---------------------- |
| Build command   | `npm run build`        |
| Deploy command  | `npx wrangler deploy`  |
| Preview command | `npx wrangler preview` |

Non-production branches get a Preview (a public URL unless Cloudflare Access is set up), configured by the `previews` block in `wrangler.jsonc`. `SENTRY_AUTH_TOKEN` is a build variable; without it the build skips the Sentry source map upload.

To deploy from your machine instead:

```sh
npm run deploy
```

## More

- [AGENTS.md](AGENTS.md): layout, conventions and how to verify a change.
- [docs/open-questions.md](docs/open-questions.md): open questions and recorded decisions.
