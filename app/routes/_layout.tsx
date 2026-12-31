import { useEffect, useRef, useState } from "react";
import { Outlet, useOutletContext } from "react-router";
import ReactLenis, { useLenis } from "lenis/react";
import Header from "~/components/Header";
import Purikura from "~/components/Purikura";
import Quote from "~/components/Quote";
import LoadingIndicator from "~/components/LoadingIndicator";
import { useLenisAutoResize } from "~/utils/useLenisAutoResize";
import Flirt from "~/components/Flirt";

export default function Layout() {
  const [isPurikuraVisible, setIsPurikuraVisible] = useState<boolean>(false);

  return (
    // Smooths wheel scrolling only. Touch keeps the browser's native scrolling
    // (no syncTouch): Lenis's simulated touch inertia is flaky on iOS and
    // speeds a single swipe up far too much.
    <ReactLenis root options={{ lerp: 0.1 }}>
      <Header
        onClickBranding={() => setIsPurikuraVisible(!isPurikuraVisible)}
      />
      {isPurikuraVisible && <Purikura />}
      <Quote />
      <Flirt />
      <Main />
      <LoadingIndicator />
    </ReactLenis>
  );
}

// Rendered INSIDE <ReactLenis> so useLenisAutoResize resolves the provider — the
// root Layout component that renders the provider can't read it.
function Main() {
  const mainRef = useRef<HTMLElement>(null);
  useLenisAutoResize(mainRef);

  // Hold the page still while the intro cover is up.
  const { isCoverUp } = useOutletContext<{ isCoverUp: boolean }>();
  const lenis = useLenis();
  useEffect(() => {
    if (isCoverUp) lenis?.stop();
    else lenis?.start();
  }, [lenis, isCoverUp]);

  // `shell` (app.css) places the page below the header, from the content start;
  // each page sets its own right spacing. It has no fixed height: a long page (About, the
  // project list) grows it, and the ResizeObserver above keeps Lenis's scroll
  // limit in step.
  return (
    <main ref={mainRef} className="shell min-h-dvh">
      <Outlet />
    </main>
  );
}
