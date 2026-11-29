# Open questions and design smells

From exploratory testing on 2026-10-31. Unverified, based on a partial read of the code.

## Questions

1. Is `$activeProject` (or `$hoveredProject`) ever cleared? `app/stores/ui.ts` gives `$activeProject` priority over hover after a click. If nothing resets it, Flirt stays activated after leaving `/projects`.
2. Can the 1.1 MB (314 KB gzipped) `MediaRenderer` client chunk shrink? It is all Mux Player: hls.js for streaming (most of it), the media-chrome control UI (hidden on this site), Mux Data and Google Cast support. The lighter `<mux-video>` element (about 790 KB, mostly hls.js) would drop the UI, and it can turn off Cast, which Mux Player can't (see below).
6. Mux Player loads Google's Cast scripts from `www.gstatic.com` in Chrome, sending visitors' IPs to Google. Mux Player 3.14.1 has no option to turn this off. `<mux-video>` accepts `disableremoteplayback`, but switching means handling the poster and blur-up placeholder by hand.
3. Is `useCdn: true` on the Sanity client deliberate? Edits can lag, and there is no draft preview or Visual Editing.
4. What should an unknown URL log? `/nope` logs `No route matches URL` as an error in the dev server.
5. Is the ABC Otto trial font licensed for production? The files are `-Trial.otf` and are served from `public/fonts`.

## Design smells

- The layout's mousemove handler reads `$hoveredEl` (a live DOM node) from a store. Components are coupled to each other's timing and DOM structure.
- The `grid[_type == "mediaGridBlock"] {…}` projection is duplicated in `app/lib/queries.ts` (lines ~59 and ~105).
- `urlFor(source: any)` in `app/lib/sanity.ts` is loosely typed.
- `wrangler.jsonc` still has the template var `VALUE_FROM_CLOUDFLARE`.
- `README.md` is still the stock React Router template.
- `.claude/skills` and `.agents/skills` are two trees joined by symlinks (see below).

## Decisions (intro cover)

- No CSS-delayed reveal for the "to start" button: it is hard to align with video play time. The button follows video playback (4s), with an 8s fallback timer.
- JavaScript never loading is treated as an unlikely case and is not handled. The 8s fallback counts from hydration.
- The intro shows once per session, tracked by a session cookie (`intro_seen`) read in the root loader.
- Keep serving the intro as `highest.mp4` (10.9 MB), as of 2026-11-29. **Why:** simplicity and cost.
  - **Accepted trade-off:** every device downloads the largest MP4 on each showing (subject to browser caching), so slow networks may see slow or stalled playback. The 8s fallback still reveals the button.
  - **Alternatives set aside:** a 720p copy (extra file and upload), a 720p static rendition through the Sanity plugin or Mux API (can't be combined with `highest`; specific resolutions carry an extra [Mux processing fee](https://www.mux.com/docs/guides/enable-static-mp4-renditions)), self-hosting in `public/` (manual compression, redeploy to replace), and adaptive streaming (heavier player, startup and reveal timing would need retesting).
- Reduced motion: the intro is removed after hydration, and `motion-reduce:hidden` hides it before then. The video may still download for these visitors; skipping `media` on `<source>` avoids extra complexity and browser testing.

## Decisions (fonts)

- Keep the full Chinese font files (FZShengSKSJW, about 5.4 MB per weight), as of 2026-11-29. **Why:** there will be more Chinese text going forward, so the fonts are not trimmed to the characters in use today.
  - **Accepted trade-off:** a page with any Chinese text downloads the whole file for that weight. The project list does, and had a simulated mobile LCP of about 45s in Lighthouse (cause not proven).

## Deferred

- Mobile fixes, including how `object-cover` crops the intro video on portrait phones.

