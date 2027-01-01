import { useRef, type CSSProperties } from "react";
import type { RenderableGridBlock } from "~/types/media";
import { getMediaAspectRatio } from "~/utils/getMediaAspectRatio";
import useInViewport from "~/hooks/useInViewport";
import MediaRenderer from "./MediaRenderer";

function MediaWrapper({
  mediaGridBlock,
  className = "",
}: {
  mediaGridBlock: RenderableGridBlock;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // Only play a cell's video while it's near/in the viewport; MediaRenderer runs
  // in controlled mode when `paused` is passed (no autoplay race).
  const inView = useInViewport(ref);

  return (
    <div
      ref={ref}
      // The Sanity placement applies from `md` up only (as CSS variables, since
      // an inline grid-column would override the phone layout).
      className={`md:[grid-column:var(--grid-column)] md:[grid-row:var(--grid-row)] ${className}`}
      style={
        {
          "--grid-column": `${mediaGridBlock.gridColumnStart} / span ${mediaGridBlock.gridColumnSpan}`,
          "--grid-row": mediaGridBlock.gridRowStart ?? "auto",
          // Cell width comes from the column span (full width on phones);
          // height follows from the media's intrinsic ratio.
          aspectRatio: getMediaAspectRatio(mediaGridBlock.media),
        } as CSSProperties
      }
    >
      <MediaRenderer
        media={mediaGridBlock.media}
        fit="contain"
        paused={!inView}
      />
    </div>
  );
}

export default function MediaGrid({
  grid,
  hitArea = false,
}: {
  grid?: RenderableGridBlock[] | null;
  /** Give every cell a `hit-area`, for a page whose content lets clicks
   *  through to a backdrop (the project page). */
  hitArea?: boolean;
}) {
  return (
    // Phones (below md): one item per row, full width, in the array order from
    // Sanity, which matches the desktop reading order. From md up: the 12-column
    // placement set in Sanity.
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
      {grid &&
        grid.map((m) => (
          <MediaWrapper
            mediaGridBlock={m}
            key={m._key}
            className={hitArea ? "hit-area" : undefined}
          />
        ))}
    </div>
  );
}
