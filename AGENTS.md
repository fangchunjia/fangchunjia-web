# fangchunjia-web

Portfolio site for designer Chunjia Fang. React Router 8 (framework mode, SSR) on a Cloudflare Worker, content from Sanity, video from Mux, Tailwind 4, GSAP + Lenis for motion. npm, not pnpm.

## Verify

There is no test or lint script. Verify a change with:

- `npm run typecheck` (also regenerates Cloudflare and route types; run it after adding or renaming a route).
- `npm run build`.
- `npm run format` after editing. A pre-commit hook (Husky + lint-staged) also runs Prettier on staged files, then `npm run typecheck`; the commit stops if typecheck fails. Prettier uses its defaults (`.prettierrc` is `{}`); generated files and `.agents/` / `.claude/` are in `.prettierignore`.
- For UI changes, run `npm run dev` (http://localhost:5173) and look at the page. Typecheck and build pass without proving the motion works.

## Layout

- Routes are file-based (`flatRoutes()`). `_layout.tsx` is the shared shell: Lenis smooth scroll, Header, Flirt, Quote, LoadingIndicator. Pages render into its `<Outlet />`.
- GROQ queries live in `app/lib/queries.ts`, each wrapped in `defineQuery` so TypeGen emits a `<Name>Result` type for it. Fragments there are plain untagged strings, because a `groq`-tagged fragment is picked up as a query and typed `never`.
- Loaders call `client.fetch(query)` without a type argument, so the result type is inferred from TypeGen. `app/types/project.ts` adds the fields loaders attach after fetching; `app/types/media.ts` is what the media components accept.
- `app/types/sanity.types.ts` is generated: never hand-edit it. The Studio lives in `fangchunjia/fangchunjia-studio` (private). After a schema change there (`sanity schema extract`, commit, push), run `npm run schema:pull` to refresh the committed `schema.json`, then `npm run typegen`. After editing a query, `npm run typegen` alone is enough. `sanity.cli.ts` exists only so the CLI finds the project root.
- Sanity project `bhisrdlp`, dataset `production`, public read, no secrets or `.env` needed.

## Conventions

- **Shell** (`.shell` in `app/app.css`, applied by `Main` in `_layout.tsx`): every page sits below the fixed header, starts at `--spacing-content-start` (where "projects" starts in the nav on desktop, the gutter on phones) and ends with a `gutter` of space after its last item (padding, so it shows only at the end of the scroll). Pages never re-create the shell's spacing (the offset below the header, the left edge, the bottom gutter); spacing inside a page is the page's own, such as the project page's top padding, which holds the floating title. The right edge is per page: add `pr-gutter` for the minimum spacing, or leave it off to run flush (Home). To break out to the left, put `shell-subgrid` on the page root and `shell-full` on the section. Spacing values (`header`, `brand`, `nav-inset`, `gutter`, `content-start`, `below-header`) are defined once in `app.css`; use them, not pixel values. Content scrolling under the header is intended.
- **Breakpoint**: phone layout below `md` (48rem); the nav collapses into the Menu popover there. The desktop values in `app.css` use the same 48rem.
- **Accent color**: `--accent` is set per project at runtime (`app/utils/applyAccentColor.tsx`). Use `text-accent` / `--accent` for fills and text, and `--accent-shadow` for the Flirt and Quote rims (it lifts dark accents so the rim stays visible).
- **Project page clicks**: from `md` up the project page's article is `pointer-events-none`, so a click anywhere but its content falls through to `<Backdrop>` (`app/components/Backdrop.tsx`), a full-screen link back to `/projects`. Anything in the article that must take its own clicks needs the `hit-area` utility (in `app.css`: restores pointer events and adds a `--spacing-hit-buffer` margin, so gaps narrower than the buffer never go back); without it, clicking it goes back. `MediaGrid` cells get it with the `hitArea` prop. The backdrop's look is the `backdrop-sheet` utility in `app.css`: semi-transparent white for now, with a dotted version (white masked by `app/assets/backdrop.svg`, where only opacity counts) commented out beside it while the client decides (see `docs/open-questions.md`).
- **Cross-component UI state** lives in nanostores (`app/stores/ui.ts`). Each atom's comment names its owner component; write to an atom only from its owner.
- **Text distortion** is a static SVG `feTurbulence` -> `feDisplacementMap` filter. Tune the look only in `app/lib/distortPresets.ts`. Render text through `<DistortedText preset="…">` or Portable Text via `portableTextDistort.tsx`; presets are the only way in. Each element renders its own `<filter>` (plus a mobile one when the preset has a `mobileScale`), and the `[data-distort]` rule in `app.css` picks which applies.
- **GSAP**: import `gsap` from `~/lib/gsap`, never from `"gsap"`, and animate with `useGSAP`. Register new plugins in `app/lib/gsap.ts`, inside its browser-only check.
- **Lenis**: a component that needs the Lenis instance must render inside `<ReactLenis>`, which is why `Main` is split out in `_layout.tsx`. Call `useLenisAutoResize` when content height changes after mount.
- **Mux blur-up** (`app/lib/mux.ts`) never throws: failure returns `null`, so callers must handle a missing placeholder.
- **Fonts**: ABC Otto (trial files, not purchased yet; see `docs/open-questions.md`) for Latin, FZShengSKSJW for CJK, both from `public/fonts`.

## Runtime

Server code runs on Cloudflare Workers (`nodejs_compat`). Keep it free of Node-only APIs, and treat module-level state, such as the Mux cache, as per-isolate and best-effort.

`worker-configuration.d.ts` and `build/` are gitignored. Both are regenerated by `npm install`, `npm run typecheck` and `npm run build`.
