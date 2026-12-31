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
    // content column.
    <div className="shell-subgrid">
      <h1 className="sr-only">Chunjia Fang</h1>
      <article className="shell-subgrid">
        <section className="shell-full h-[calc(100svh-var(--spacing-header))] pl-[20vw] flex items-end justify-end [container-type:size]">
          <h2 className="sr-only">Cover</h2>
          <div
            style={
              coverAr
                ? {
                    aspectRatio: coverAr,
                    // Largest box of the cover's ratio that fits the section's
                    // content area in BOTH axes (cq units are relative to the
                    // container's content box). `aspect-ratio` derives the
                    // height; flex pins the box to the bottom-right.
                    width: "min(100cqw, 100cqh * var(--cover-ar))",
                    ["--cover-ar" as string]: coverAr,
                  }
                : { width: "100%", height: "100%" }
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
