import { createClient } from "@sanity/client";
import {
  createImageUrlBuilder,
  type SanityImageSource,
} from "@sanity/image-url";

export const client = createClient({
  projectId: "bhisrdlp",
  dataset: "production",
  apiVersion: "2024-01-01",
  useCdn: true,
});

const builder = createImageUrlBuilder(client);
export const urlFor = (source: SanityImageSource) => builder.image(source);

// Cover image source ref, optimized for on-screen display. Used by both the
// eager warm-up (preload) and the render so the URLs always match.
export const coverImageUrl = (ref: string) =>
  urlFor(ref).width(1600).auto("format").quality(80).url();

// 1200x630 JPEG for social cards (og:image). JPEG is requested explicitly
// because link-preview crawlers vary in format support. Cropped from the top,
// which keeps the face in a portrait photo.
export const ogImageUrl = (source: SanityImageSource) =>
  urlFor(source)
    .width(1200)
    .height(630)
    .fit("crop")
    .crop("top")
    .format("jpg")
    .quality(80)
    .url();
