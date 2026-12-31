import { useEffect, useState } from "react";
import { Outlet, useLocation, useMatches } from "react-router";
import { useStore } from "@nanostores/react";
import { useMotionValue } from "motion/react";
import { $activeProject, $hoveredProject } from "~/stores/ui";
import ProjectTitle from "~/components/ProjectTitle";

// Gap (px) from the cursor to the floating title's top-left corner, so the label
// sits just off the cursor's bottom-right rather than under the pointer.
const CURSOR_OFFSET = { x: 12, y: 16 };

// Title positions per history entry (keyed by location.key), so Back/Forward
// and reload put the title back where it was, the way React Router restores
// scroll. Session storage, like React Router's scroll positions; best-effort,
// since storage can be unavailable (private mode, blocked site data).
type TitlePosition = { x: number; y: number };
const STORAGE_KEY = "project-title-positions";

function readPositions(): Record<string, TitlePosition> {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function savePosition(key: string, position: TitlePosition) {
  try {
    sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...readPositions(), [key]: position }),
    );
  } catch {
    // Not restorable then; the title falls back to the panel corner.
  }
}

export default function ProjectsLayout() {
  const matches = useMatches();
  const isDetailPage = matches.some(
    (match) => match.id === "routes/_layout.projects.$slug",
  );
  const location = useLocation();
  const hoveredProject = useStore($hoveredProject);
  const activeProject = useStore($activeProject);

  // Position (px, fixed-viewport) of the floating title overlay, driven as a
  // transform so it can track the cursor at 60fps without re-rendering.
  const titleX = useMotionValue(0);
  const titleY = useMotionValue(0);
  // Whether titleX/titleY hold a position for this visit: set while a mouse
  // hovers (or a tap lands on) a project in the list, and kept when that
  // project is clicked, so the title holds where the pointer was; or restored
  // for a detail page reached by Back/Forward or reload. Without one (the
  // detail page opened directly or by keyboard) the title starts at the
  // project panel's corner instead (see ProjectTitle).
  const [hasPointerPosition, setHasPointerPosition] = useState(false);

  useEffect(() => {
    // Each visit to the list starts without a position (the list also clears
    // the hover and click state when it mounts).
    if (!isDetailPage) {
      setHasPointerPosition(false);
      return;
    }
    // Detail page reached from the list with a pointer position: remember it
    // for this history entry.
    if (hasPointerPosition) {
      savePosition(location.key, { x: titleX.get(), y: titleY.get() });
      return;
    }
    // Otherwise restore this entry's position, if it has one and its corner is
    // still on screen (the window may have shrunk since).
    const saved = readPositions()[location.key];
    if (saved && saved.x < window.innerWidth && saved.y < window.innerHeight) {
      titleX.set(saved.x);
      titleY.set(saved.y);
      setHasPointerPosition(true);
    }
    // Runs once per page (history entry): hasPointerPosition is read, not a
    // trigger, so later pointer updates don't re-save.
  }, [isDetailPage, location.key]);

  // This layout owns the on-screen project display for the whole projects
  // section; reset to neutral when the section unmounts (leaving to Home/About).
  useEffect(() => {
    return () => {
      $activeProject.set(null);
      $hoveredProject.set(null);
    };
  }, []);

  useEffect(() => {
    // Mouse events, so a tap in the mobile layout works like a desktop click:
    // browsers send a mouse move to the tap point before the click (but not
    // while scrolling), and the title lands where the finger tapped.
    const onMove = (e: MouseEvent) => {
      // Once a project is clicked, the title holds at its captured spot.
      if ($activeProject.get()) return;
      // Pointer off the list: drop the position, so a project then opened by
      // keyboard doesn't show the title at this stale spot.
      if (!$hoveredProject.get()) {
        setHasPointerPosition(false);
        return;
      }
      // Float the title just off the cursor's bottom-right.
      titleX.set(e.clientX + CURSOR_OFFSET.x);
      titleY.set(e.clientY + CURSOR_OFFSET.y);
      setHasPointerPosition(true);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [titleX, titleY]);

  // On click the cursor-follow above gates off (see !$activeProject.get()), so
  // titleX/titleY simply freeze at the last cursor position — the title holds
  // right where the pointer was and persists through the list→detail transition.

  const onScreenProject = activeProject || hoveredProject || null;

  return (
    <>
      {onScreenProject && (
        <ProjectTitle
          project={onScreenProject}
          reveal={isDetailPage}
          position={hasPointerPosition ? { x: titleX, y: titleY } : "panel"}
        />
      )}
      <Outlet />
    </>
  );
}
