import { useRef, useState } from "react";
import { Link } from "react-router";

// How far the pointer may move between press and release for it to still
// count as a click on the backdrop, not a drag.
const DRAG_TOLERANCE_PX = 5;

type Point = { x: number; y: number };

// The project page's backdrop (desktop): a full-screen link back to the
// projects list behind the article, drawn as a semi-transparent sheet (backdrop-sheet),
// with a "Back" label that follows the cursor over it.
export default function Backdrop() {
  const [hovered, setHovered] = useState(false);
  const [position, setPosition] = useState<Point>({ x: 0, y: 0 });
  const pressedAt = useRef<Point | null>(null);

  return (
    <>
      {/* Pointer-only shortcut. Hidden from keyboard and assistive tech, which
          use the labelled Back link in the nav. Desktop only: on phones the
          header's Back link is enough. Not draggable, so a press-and-drag on
          it doesn't pull out the browser's link drag image. */}
      <Link
        aria-hidden="true"
        tabIndex={-1}
        className="hidden md:block fixed inset-0 z-backdrop backdrop-sheet"
        to={"/projects"}
        draggable={false}
        onPointerDown={(e) => {
          pressedAt.current = { x: e.clientX, y: e.clientY };
        }}
        onClick={(e) => {
          // Going back only on a deliberate click, not the end of a drag. (A
          // text-selection drag that ends here never clicks the link: its
          // press was on the content, so the click goes to a shared ancestor.)
          const start = pressedAt.current;
          pressedAt.current = null;
          const dragged =
            !start ||
            Math.hypot(e.clientX - start.x, e.clientY - start.y) >
              DRAG_TOLERANCE_PX;
          if (dragged) e.preventDefault();
        }}
        onMouseMove={(e) => {
          setHovered(true);
          setPosition({ x: e.clientX, y: e.clientY });
        }}
        onMouseLeave={() => setHovered(false)}
      />
      {hovered && (
        <div
          className="pointer-events-none fixed z-overlay-content -translate-x-1/2 -translate-y-full text-sm font-medium text-accent"
          style={{ left: position.x, top: position.y }}
        >
          Back
        </div>
      )}
    </>
  );
}
