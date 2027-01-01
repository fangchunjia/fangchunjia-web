import { useRef, useState } from "react";
import { Link } from "react-router";

// How far (px) the pointer may move between press and release for it to
// still count as a click on the backdrop, not a drag.
const DRAG_TOLERANCE = 5;

// The project page's backdrop (desktop): a full-screen link back to the
// projects list behind the article, tinted with the accent (backdrop-dots),
// with a "Back" label that follows the cursor over it.
export default function Backdrop() {
  const [hovered, setHovered] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const pressedAt = useRef<{ x: number; y: number } | null>(null);

  return (
    <>
      {/* Pointer-only shortcut. Hidden from keyboard and assistive tech, which
          use the labelled Back link in the nav. Desktop only: on phones the
          panel is full width and the header's Back link is enough. */}
      <Link
        aria-hidden="true"
        tabIndex={-1}
        className="hidden md:block fixed inset-0 z-backdrop backdrop-dots"
        to={"/projects"}
        onPointerDown={(e) => {
          pressedAt.current = { x: e.clientX, y: e.clientY };
        }}
        onClick={(e) => {
          // Going back only on a deliberate click: not the end of a drag, and
          // not while text is selected (releasing a selection drag here).
          const start = pressedAt.current;
          pressedAt.current = null;
          const dragged =
            !start ||
            Math.hypot(e.clientX - start.x, e.clientY - start.y) >
              DRAG_TOLERANCE;
          const selecting = !window.getSelection()?.isCollapsed;
          if (dragged || selecting) e.preventDefault();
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
