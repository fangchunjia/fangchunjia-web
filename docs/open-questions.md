# Open questions and design smells

From exploratory testing on 2026-10-31. Unverified, based on a partial read of the code.

## Questions

1. Can the 1.1 MB (314 KB gzipped) `MediaRenderer` client chunk shrink? It is all Mux Player: hls.js for streaming (most of it), the media-chrome control UI (hidden on this site), Mux Data and Google Cast support. The lighter `<mux-video>` element (about 790 KB, mostly hls.js) would drop the UI, and it can turn off Cast, which Mux Player can't (see question 2). Kept as is for now.
2. Mux Player loads Google's Cast scripts from `www.gstatic.com` in Chrome, sending visitors' IPs to Google. Mux Player 3.14.1 has no option to turn this off. `<mux-video>` accepts `disableremoteplayback`, but switching means handling the poster and blur-up placeholder by hand. Kept as is for now.

3. Project-page backdrop: plain or dotted? Awaiting the client's decision, as of 2027-01-02. The site shows plain white at 50% opacity. The dotted version (`app/assets/backdrop.svg` as a mask over white at 0.8 opacity) is commented out in the `backdrop-sheet` utility in `app/app.css`. To switch, swap its `background-color` line for the commented-out block. If plain wins, delete that block and `backdrop.svg`.

## Answered

- **Unknown URLs no longer log a server error.** `handleError` in `app/entry.server.tsx` skips 404s, which used to log `No route matches URL` with a stack trace in production. Other errors are logged as before.
- **`$activeProject` and `$hoveredProject` are cleared** when leaving the projects section: `app/routes/_layout.projects.tsx` resets both to `null` when it unmounts, so Flirt does not stay activated on Home or About.
- **`useCdn: true` on the Sanity client is deliberate**, as of 2026-12-31. **Why:** the CDN is faster and the content changes rarely. **Accepted trade-off:** edits can take a while to appear, and there is no draft preview or Visual Editing.
- **The privacy page has a real contact email**, as of 2026-12-31. Update `app/routes/_layout.privacy.tsx` whenever a cookie, browser storage or third-party service is added.
- **The mobile media grid stacks items in their Sanity array order**, as of 2026-12-31, with no sorting by `gridRowStart`. Today that matches the desktop reading order on every page. **Accepted trade-off:** if an editor reorders rows in Sanity without reordering the array, mobile and desktop show items in different orders.
- **Only the project text (`wavy`) is toned down on mobile**, as of 2026-12-31. The About body (`strong`) keeps the same strength on all screens.
- **ABC Otto is not purchased yet**, as of 2026-12-31, because the font is not decided. The site serves the `-Trial.otf` files from `public/fonts` until then. Buy a license or switch fonts before launch.

## Design smells

- The `grid[_type == "mediaGridBlock"] {…}` projection is duplicated in `app/lib/queries.ts` (lines ~59 and ~105). Kept as is for now, as of 2026-12-31: Home may diverge from the project page.
- `.claude/skills` and `.agents/skills` are two trees joined by symlinks: the entries in `.claude/skills` link into `.agents/skills`.

## Decisions (observability)

- Sentry is the one place for observability, as of 2026-12-31: errors, tracing and page speed (Web Vitals) for both the browser and the Worker. **Why:** one place to see problems. Cloudflare Web Analytics was set aside for this reason.
  - **Accepted trade-off:** Sentry with tracing makes the main browser script about 1.8 times bigger (about 211 KB to 386 KB, 125 KB gzipped).
  - 404s are not reported, in the browser or on the Worker.
  - Every visit is traced (`tracesSampleRate: 1.0`) because portfolio traffic is low. Lower it if the Sentry span quota runs short, and update the privacy page to match.

## Decisions (intro cover)

- No CSS-delayed reveal for the "to start" button: it is hard to align with video play time. The button follows video playback (4s), with an 8s fallback timer.
- JavaScript never loading is treated as an unlikely case and is not handled. The 8s fallback counts from hydration.
- The intro shows once per session, tracked by a session cookie (`intro_seen`) read in the root loader.
- Keep serving the intro as `highest.mp4` (10.9 MB), as of 2026-11-29. **Why:** simplicity and cost.
  - **Accepted trade-off:** every device downloads the largest MP4 on each showing (subject to browser caching), so slow networks may see slow or stalled playback. The 8s fallback still reveals the button.
  - **Alternatives set aside:** a 720p copy (extra file and upload), a 720p static rendition through the Sanity plugin or Mux API (can't be combined with `highest`; specific resolutions carry an extra [Mux processing fee](https://www.mux.com/docs/guides/enable-static-mp4-renditions)), self-hosting in `public/` (manual compression, redeploy to replace), and adaptive streaming (heavier player, startup and reveal timing would need retesting).
- Portrait screens show the whole intro video (`object-contain`) instead of cropping it, as of 2026-12-31.
- Reduced motion: the intro is removed after hydration, and `motion-reduce:hidden` hides it before then. The video may still download for these visitors; skipping `media` on `<source>` avoids extra complexity and browser testing.

## Decisions (fonts)

- Keep the full Chinese font files (FZShengSKSJW, about 5.4 MB per weight), as of 2026-11-29. **Why:** there will be more Chinese text going forward, so the fonts are not trimmed to the characters in use today.
  - **Accepted trade-off:** a page with any Chinese text downloads the whole file for that weight. The project list does, and had a simulated mobile LCP of about 45s in Lighthouse (cause not proven).
