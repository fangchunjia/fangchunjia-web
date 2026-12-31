import { motion, type MotionValue } from "motion/react";
import type { ProjectInfo } from "~/types/project";
import DistortedText from "./DistortedText";

export default function ProjectTitle({
  project,
  reveal,
  position,
}: {
  project: ProjectInfo;
  reveal: boolean;
  // A pointer position (px, viewport), or "panel": the top-left corner of the
  // project panel on the detail page, which the shell defines (top: the header
  // height; left: where content starts). The title then sits in the panel's
  // top padding, above the cover.
  position: { x: MotionValue<number>; y: MotionValue<number> } | "panel";
}) {
  const atPanel = position === "panel";
  return (
    <motion.div
      // Decorative floating label that duplicates the route's real (sr-only)
      // <h1>; hidden from assistive tech so there's a single heading per page.
      aria-hidden="true"
      initial={{
        filter: "blur(2px)",
        backgroundColor: "rgba(231, 231, 231, 0)",
      }}
      animate={{
        filter: reveal ? "blur(0px)" : "blur(2px)",
        // On reveal: snap to the dark bg, then animate to the lighter one (the
        // array is the keyframe sequence). When not revealed: fade the bg out.
        backgroundColor: reveal
          ? [
              "var(--color-fangchunjia-gray-dark)",
              "var(--color-fangchunjia-gray)",
            ]
          : "",
        transition: { duration: 0.8 },
      }}
      style={{
        ...(atPanel ? {} : { x: position.x, y: position.y }),
        color: project.accentColor.hex,
      }}
      // Decorative, so it never takes clicks or taps meant for what is under it
      // (e.g. the header Back link on phones).
      className={`font-medium text-lg fixed z-chrome pointer-events-none ${
        atPanel ? "top-header left-content-start" : "top-0 left-0"
      }`}
    >
      <div className="leading-6">
        <DistortedText as="span" preset="strong">
          {project.title}
        </DistortedText>
      </div>
    </motion.div>
  );
}
