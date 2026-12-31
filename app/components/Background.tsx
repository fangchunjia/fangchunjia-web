// Site-wide background image. A fixed <img> on its own compositor layer instead
// of a CSS `background-image`: `background-attachment: fixed` and `cover` force
// Chrome to repaint the whole viewport on every scroll and resize frame, while a
// promoted layer is rasterized once and only composited or scaled on the GPU.
//
// Variants in public/background/ are generated from the source image (4724x3780,
// aspect 1.25) at the widths below, as AVIF with a JPEG fallback.

const WIDTHS = [960, 1440, 1920, 2560, 3200];
const ASPECT = 1.25; // width / height of the source image

const srcSet = (ext: string) =>
  WIDTHS.map((w) => `/background/background-${w}.${ext} ${w}w`).join(", ");

// `object-cover` renders the image at least as wide as the viewport, and on
// tall/portrait viewports at the height times the aspect ratio.
const sizes = `max(100vw, ${ASPECT * 100}lvh)`;

// The image, pinned to the top-left of the screen. Both layers below render it
// the same way, so they line up pixel for pixel (and share one download).
function BackgroundPicture() {
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet("avif")} sizes={sizes} />
      <img
        src="/background/background-1920.jpg"
        srcSet={srcSet("jpg")}
        sizes={sizes}
        alt=""
        decoding="async"
        className="h-lvh w-full object-cover object-top will-change-transform"
      />
    </picture>
  );
}

export default function Background() {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-(--z-index-background) overflow-hidden"
      >
        <BackgroundPicture />
      </div>
      {/* The same image clipped to the top safe area (the notch strip), above
          page content, so content scrolling up disappears behind it like under
          an iOS status bar. 0 high on screens without one. */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 h-safe-top z-(--z-index-safe-top) overflow-hidden"
      >
        <BackgroundPicture />
      </div>
    </>
  );
}
