import { motion } from "motion/react";
import { urlFor } from "~/lib/sanity";

// 3:4 photo (the asset is 1080x1440), at a given width.
const photo = (width: number) =>
  urlFor("image-eb95be5f4e8985c2a064c1aa95a3448a701cc56e-1080x1440-jpg")
    .width(width)
    .height(Math.round((width * 4) / 3))
    .url();

export default function Purikura() {
  return (
    <motion.img
      drag
      dragMomentum={false}
      // Full width on phones, 20rem from md up.
      className="fixed top-[calc(var(--spacing-header)+2.5rem)] left-0 w-full md:w-80 z-chrome"
      alt="Photo of Chunjia"
      src={photo(600)}
      srcSet={`${photo(600)} 600w, ${photo(1080)} 1080w`}
      sizes="(width >= 48rem) 20rem, 100vw"
    />
  );
}
