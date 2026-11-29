// Project data as the loaders return it: the TypeGen query result, plus the
// fields `enrichCover` (app/lib/mux.ts) adds to the cover media after fetching.
import type { ProjectsQueryResult } from "~/types/sanity.types";

type QueryProject = ProjectsQueryResult[number];

export type CoverMedia = NonNullable<QueryProject["cover"]["media"]> & {
  // Blur-up image and CSS-ready ratio, so the box is reserved before load.
  placeholder?: string;
  aspectRatio?: string;
};

export type ProjectCover = Omit<QueryProject["cover"], "media"> & {
  media: CoverMedia | null;
};

// A project as listed on /projects. The detail query returns a superset.
export type ProjectInfo = Omit<QueryProject, "cover"> & { cover: ProjectCover };
