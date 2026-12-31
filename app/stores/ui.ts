import { atom, computed } from "nanostores";
import type { ProjectInfo } from "~/types/project";

// Owned by ProjectList (/projects), to keep track of the hovered project. The
// projects layout reads it to decide whether the floating title follows the
// pointer.
export const $hoveredProject = atom<ProjectInfo | null>(null);

// Owned by ProjectList (/projects), to keep track of the clicked project.
// When it's different from $hoveredProject, it should have priority (activeProject || hoveredProject).
export const $activeProject = atom<ProjectInfo | null>(null);

// Derived: true whenever a project is being interacted with (clicked or hovered).
export const $isFlirtActivated = computed(
  [$activeProject, $hoveredProject],
  (active, hovered) => active !== null || hovered !== null,
);
