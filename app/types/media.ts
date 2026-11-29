// The fields the media components actually read. Structural and null-tolerant so
// that TypeGen query results (which use `null` for missing values) satisfy it,
// with or without the loader's enrichment.
export type RenderableMedia = {
  mediaType?: "image" | "video";
  video?: {
    asset?: { playbackId?: string | null; aspectRatio?: string | null } | null;
  } | null;
  image?: {
    asset?: { _ref: string };
    aspectRatio?: number | null;
  } | null;
  alt?: string | null;
  // Added by loaders that enrich the media (see app/lib/mux.ts).
  placeholder?: string;
  aspectRatio?: string;
};

export type RenderableGridBlock = {
  _key: string;
  gridColumnStart: number;
  gridColumnSpan: number;
  gridRowStart?: number | null;
  media?: RenderableMedia | null;
};
