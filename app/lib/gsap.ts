import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

// The one place GSAP plugins are registered, so every importer gets a set-up
// `gsap`. Import `gsap` from here, not from "gsap". Browser only: GSAP never
// runs during SSR.
if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP);
}

export { gsap };
