import MediaGrid from "~/components/MediaGrid";
import type { Route } from "./+types/_layout._index";
import { rootOrigin, seoMeta } from "~/lib/seo";
import { homeQuery } from "~/lib/queries";
import { client, ogImageUrl } from "~/lib/sanity";
import { useLoaderData } from "react-router";
import { getMediaAspectRatio } from "~/utils/getMediaAspectRatio";
import MediaRenderer from "~/components/MediaRenderer";

export function meta({ matches, location, loaderData }: Route.MetaArgs) {
  const photo = loaderData?.home?.profilePhoto;
  return seoMeta({
    title: "Chunjia Fang",
    description:
      "Portfolio of Chunjia Fang — designer. Selected projects and work.",
    origin: rootOrigin(matches),
    path: location.pathname,
    image: photo?.asset ? ogImageUrl(photo) : undefined,
  });
}

export async function loader({}: Route.LoaderArgs) {
  // Typed as `HomeQueryResult`, inferred from the query via TypeGen.
  const home = await client.fetch(homeQuery);

  return { home };
}

export default function Home() {
  const { home } = useLoaderData<typeof loader>();
  const coverAr = getMediaAspectRatio(home?.cover?.media);

  return (
    // No right gutter: the cover and the grid run flush to the right edge, by
    // design. Subgrid so the cover can also break out to the left of the
    // content column (from md up).
    <div className="shell-subgrid">
      <h1 className="sr-only">Chunjia Fang</h1>
      <article className="shell-subgrid">
        {/* Phones: the cover sits in the flow at full content width, then the
            grid below it, one item after another (like a project page). From
            md up: the section fills the first screen below the header (breaking
            out to the left), and the cover is the largest box of its ratio that
            fits it, pinned to the bottom right. */}
        <section className="mb-4 md:mb-0 md:shell-full md:h-[calc(100svh-var(--spacing-header))] md:pl-[20vw] md:flex md:items-end md:justify-end md:[container-type:size]">
          <h2 className="sr-only">Cover</h2>
          <div
            className={
              coverAr
                ? // cq units are relative to the section's content box;
                  // aspect-ratio derives the height.
                  "w-full md:w-[min(100cqw,100cqh*var(--cover-ar))]"
                : "w-full aspect-video md:aspect-auto md:h-full"
            }
            style={
              coverAr
                ? {
                    aspectRatio: coverAr,
                    ["--cover-ar" as string]: coverAr,
                  }
                : undefined
            }
          >
            <MediaRenderer media={home?.cover?.media} fit="contain" />
          </div>
        </section>
        <section>
          <MediaGrid grid={home?.grid} />
        </section>
      </article>
    </div>
  );
}
