import { useLoaderData, data } from "react-router";
import { useEffect } from "react";
import type { Route } from "./+types/_layout.projects.$slug";
import { client, coverImageUrl } from "~/lib/sanity";
import { rootOrigin, seoMeta } from "~/lib/seo";
import { enrichCover } from "~/lib/mux";
import { projectDetailQuery } from "~/lib/queries";
import MediaGrid from "~/components/MediaGrid";
import { PortableText } from "@portabletext/react";
import { distortComponents } from "~/components/portableTextDistort";
import DistortedText from "~/components/DistortedText";
import { $activeProject } from "~/stores/ui";
import { useStore } from "@nanostores/react";
import type { CoverMedia } from "~/types/project";
import applyAccentColor from "~/utils/applyAccentColor";
import Backdrop from "~/components/Backdrop";
import MediaRenderer from "~/components/MediaRenderer";
import { getMediaAspectRatio } from "~/utils/getMediaAspectRatio";

// Absolute social-card image from the cover: Sanity CDN URL for images, Mux
// thumbnail for videos. Both are already absolute, so no origin needed.
function coverOgImage(media?: CoverMedia | null): string | undefined {
  if (media?.mediaType === "image" && media.image?.asset?._ref)
    return coverImageUrl(media.image.asset._ref);
  if (media?.mediaType === "video" && media.video?.asset?.playbackId)
    return `https://image.mux.com/${media.video.asset.playbackId}/thumbnail.jpg`;
  return undefined;
}

export function meta({ loaderData, matches, location }: Route.MetaArgs) {
  const project = loaderData?.project;
  return seoMeta({
    title: project
      ? `Chunjia Fang (${project.title})`
      : "Chunjia Fang (Project)",
    description: project?.subtitle || "A project by Chunjia Fang.",
    origin: rootOrigin(matches),
    path: location.pathname,
    image: coverOgImage(project?.cover.media),
    type: "article",
  });
}

export async function loader({ params }: Route.LoaderArgs) {
  const project = await client.fetch(projectDetailQuery, {
    // The route only matches with a slug.
    slug: params.slug!,
  });

  if (!project) {
    throw data("Project not found", { status: 404 });
  }
  const cover = await enrichCover(project.cover);
  return { project: { ...project, cover } };
}

// Built once at module level: a new components object on each render gives
// React new block component types, so it remounts them, and each remount
// gets a new useId seed, visibly redrawing the distortion.
const descriptionComponents = distortComponents({
  preset: "wavy",
  blocks: ["normal", "h1", "h2", "h3"],
});

export default function ProjectDetail() {
  const { project } = useLoaderData<typeof loader>();
  const activeProject = useStore($activeProject);
  const coverAr = getMediaAspectRatio(project.cover.media);

  useEffect(() => {
    if (!activeProject) {
      $activeProject.set({
        _id: project._id,
        category: project.category,
        title: project.title,
        subtitle: project.subtitle,
        slug: project.slug,
        year: project.year,
        cover: project.cover,
        accentColor: project.accentColor,
        labels: project.labels,
      });
    }
    applyAccentColor(project.accentColor.hex as string);
    return () => {
      applyAccentColor(null);
    };
  }, []);

  return (
    <>
      <Backdrop />
      {/* In the page flow like every other page: the shell places it, the root
          Lenis scrolls it, and it passes under the header. It sits above the
          desktop backdrop link (z-overlay-content over z-backdrop) but lets
          clicks through from md up: only its content (`hit-area`: the cover,
          the text blocks, the grid cells, each with a buffer) takes them, so
          the empty space around and between them goes back. Inline-size container for the cover cap. The
          top padding holds the floating project title (<ProjectTitle> at the
          panel corner), so keep it at least the title's height (24px). */}
      <article className="relative z-overlay-content md:pointer-events-none pt-8 pr-gutter [container-type:inline-size]">
        {/* Server-rendered document heading. Visually hidden — the project
              title is shown via the floating overlay in the projects layout —
              but present in SSR HTML for crawlers and assistive tech. */}
        <h1 className="sr-only">{project.title}</h1>
        <section className="flex">
          <h2 className="sr-only">Cover</h2>
          {/* Ratio-driven box; aspect-ratio derives the height. Phones: full
              width, like the grid items below. From md up: at most half the
              page width and half the screen height below the header. The md
              width is explicit (as on Home) rather than `auto`, which would
              take it from the player's content: 0, then 300px, then the
              video's own width as it loads, so the cover grows in. With no
              ratio the var is unset, the width falls back to `auto`, and the
              maxes still bound it. */}
          <div
            className="hit-area w-full md:w-[min(50cqw,var(--spacing-below-header)/2*var(--cover-ar))] md:max-h-[calc(var(--spacing-below-header)/2)] md:max-w-[50cqw] m-auto"
            style={{
              aspectRatio: coverAr,
              ["--cover-ar" as string]: coverAr,
            }}
          >
            <MediaRenderer media={project.cover.media} fit="contain" />
          </div>
        </section>
        <section className="grid grid-cols-12 gap-4 mt-8">
          <h2 className="sr-only">Info</h2>
          {/* Ratio-driven box bounded by both maxes: width fills, aspect-ratio
                  derives height, and max-height re-shrinks width when it binds. */}
          <div className="col-start-1 col-span-12 font-medium text-accent leading-4">
            {/* w-fit: each text block takes clicks as one box, as wide as its
                longest line, not the full row. */}
            <div className="hit-area w-fit text-sm leading-5">
              <div>
                <DistortedText as="span" preset="wavy">
                  {project.year}
                </DistortedText>
              </div>
              {project.externalLink && (
                <div>
                  <DistortedText as="span" preset="wavy">
                    {project.externalLink}
                  </DistortedText>
                </div>
              )}
              {project.subtitle && (
                <div>
                  <DistortedText as="span" preset="wavy">
                    {project.subtitle}
                  </DistortedText>
                </div>
              )}
            </div>

            {project.description && (
              <div className="hit-area w-fit mt-4 text-md leading-5">
                <PortableText
                  value={project.description}
                  components={descriptionComponents}
                />
              </div>
            )}
          </div>
        </section>
        {/* Images section — follows cover in natural flow */}
        {project.grid?.length && (
          <section className="mt-8">
            <h2 className="sr-only">Gallery</h2>
            <MediaGrid grid={project.grid} hitArea />
          </section>
        )}
      </article>
    </>
  );
}
