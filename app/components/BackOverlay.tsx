import { useState } from "react";
import { Link } from "react-router";

export default function BackOverlay() {
  const [hovered, setHovered] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  return (
    <>
      {/* Pointer-only shortcut. Hidden from keyboard and assistive tech, which
          use the labelled Back link in the nav. Desktop only: on phones the
          panel is full width and the header's Back link is enough. */}
      <Link
        aria-hidden="true"
        tabIndex={-1}
        className="hidden md:block fixed inset-0 z-overlay"
        to={"/projects"}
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
