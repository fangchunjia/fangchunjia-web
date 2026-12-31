# fangchunjia-web

Portfolio site for designer Chunjia Fang: React Router (framework mode, SSR) on a Cloudflare Worker, content from Sanity, video from Mux.

## Develop

```sh
npm install
npm run dev        # http://localhost:5173
```

Before committing, `npm run typecheck` and `npm run build` should pass. A pre-commit hook formats staged files with Prettier and runs the typecheck.

## Deploy

```sh
npm run deploy
```

## More

- [AGENTS.md](AGENTS.md): layout, conventions and how to verify a change.
- [docs/open-questions.md](docs/open-questions.md): open questions and recorded decisions.
