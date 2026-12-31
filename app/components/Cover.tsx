import { useState, useRef, useEffect } from "react";
import ToStartGraphic from "~/assets/graphics/start.svg?react";
import { useGSAP } from "@gsap/react";
import { gsap } from "~/lib/gsap";

// Duration/delay (seconds) knobs, kept in one place so they're easy to tune and
// the surrounding comments can describe intent, not numbers.
const REVEAL = {
  playedFor: 4, // video playback time (s) after which "to start" appears
  fallback: 8, // wall-clock time (s) after mount at which "to start" appears regardless, so the entry never depends on the video loading
} as const;

const EXIT = {
  clickDelay: 0.2, // hold on the paused frame after clicking "to start", before fading
  toStartFadeOut: 0.4, // "to start" graphic fading out
  coverFade: 0.8, // whole cover dissolving into the page underneath
} as const;

function CoverVideo({
  onExit,
  onFailed,
  onTimeUpdate,
  ref,
}: {
  // Fired when the intro is over: the video played through.
  onExit: () => void;
  // Fired when the video errors/fails to load. The user still needs a way in,
  // so the caller reveals "to start" rather than bailing out.
  onFailed: () => void;
  onTimeUpdate: (currentTime: number) => void;
  ref?: React.Ref<HTMLVideoElement>;
}) {
  return (
    <video
      ref={ref}
      // Landscape screens: fill, cropping the edges. Portrait screens: show the
      // whole (landscape) video on the black backdrop instead of cropping most
      // of it away.
      className="w-full h-full object-cover portrait:object-contain"
      autoPlay
      muted
      playsInline
      preload="auto"
      poster="https://image.mux.com/e3GC55qNEuxgtjryZKO9CghBejRZfnhsNSzfQwP4ZuA/thumbnail.webp?width=1920&time=0"
      onEnded={onExit}
      onError={onFailed}
      onTimeUpdate={(e) => onTimeUpdate(e.currentTarget.currentTime)}
    >
      <source
        src="https://stream.mux.com/e3GC55qNEuxgtjryZKO9CghBejRZfnhsNSzfQwP4ZuA/highest.mp4"
        type="video/mp4"
      />
    </video>
  );
}

export default function Cover({
  // Fired once the intro is over; the parent then unmounts Cover.
  onComplete,
}: {
  onComplete: () => void;
}) {
  const container = useRef<HTMLDivElement | null>(null);
  const videoEl = useRef<HTMLVideoElement | null>(null);
  const toStart = useRef<HTMLDivElement | null>(null);
  // Exit has begun: set by `onExit` when the video plays through / errors, or
  // the user clicks "to start". Kicks off the exit timeline (the `[end]` useGSAP
  // below).
  const [end, setEnd] = useState(false);
  // "to start" is visible and clickable. One-way: set once the video has played
  // for REVEAL.playedFor, on video failure, or by the REVEAL.fallback timer,
  // whichever comes first. Nothing un-sets it; the exit fades it out via GSAP.
  const [showToStart, setShowToStart] = useState(false);
  // Movement-driven hover for the "to start" graphic: CSS `:hover` would fire
  // the instant the button fades in under an already-stationary cursor, so the
  // default green would never show. Gate the white state on a real mouse *move*
  // instead, and reset on leave.
  const [toStartHovered, setToStartHovered] = useState(false);
  const onExit = () => {
    setEnd(true);
  };
  // Hold before the exit fade. Stays 0 unless the user clicks, so a video that
  // plays through fades out right away.
  const exitDelay = useRef(0);
  const onClickToStart = () => {
    // Freeze on the current frame right away; it stays put through the delay and
    // the fade.
    videoEl.current?.pause();
    exitDelay.current = EXIT.clickDelay;
    onExit();
  };

  useEffect(() => {
    // Respect reduced-motion: skip the whole video intro rather than autoplay
    // a full-screen clip.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onComplete();
      return;
    }

    // The video starts from the server-rendered HTML, before React hydrates, so
    // its progress/ended events may already have been missed. Catch up.
    const el = videoEl.current;
    if (el) {
      if (el.ended) setEnd(true);
      else if (el.currentTime >= REVEAL.playedFor) setShowToStart(true);
    }

    // Entry fallback: a plain timer, so it holds if the video never loads or
    // stalls (timeupdate would never fire).
    const fallback = setTimeout(
      () => setShowToStart(true),
      REVEAL.fallback * 1000,
    );
    return () => clearTimeout(fallback);
  }, []);

  useGSAP(() => {
    if (!end) return;

    gsap
      .timeline({ delay: exitDelay.current })
      .to(toStart.current, { opacity: 0, duration: EXIT.toStartFadeOut })
      .to(
        container.current,
        {
          opacity: 0,
          duration: EXIT.coverFade,
          onComplete,
        },
        "<",
      );
  }, [end]);

  return (
    <div
      // motion-reduce:hidden covers the gap before hydration, when the effect
      // above hasn't yet removed Cover for reduced-motion users.
      className="fixed inset-0 flex z-cover bg-fangchunjia-gray motion-reduce:hidden"
      ref={container}
    >
      <div className="w-full h-full bg-fangchunjia-black">
        <CoverVideo
          onExit={onExit}
          onFailed={() => setShowToStart(true)}
          onTimeUpdate={(t) => {
            if (t >= REVEAL.playedFor) setShowToStart(true);
          }}
          ref={videoEl}
        />
      </div>
      {/* `invisible` also takes the hidden button out of the tab order. */}
      <div
        className={`absolute inset-0 flex ${
          showToStart ? "opacity-100" : "invisible opacity-0"
        }`}
        ref={toStart}
      >
        {/* The padding is a larger hit area around the graphic. Phones: the
            button spans the screen width (side padding would push graphic +
            padding past the screen edge and off center). */}
        <button
          className="m-auto flex cursor-pointer w-full py-24 md:w-auto md:p-24"
          onClick={onClickToStart}
          onMouseMove={() => setToStartHovered(true)}
          onMouseLeave={() => setToStartHovered(false)}
          aria-label="Enter site"
        >
          <div
            className={`w-60 m-auto ${
              toStartHovered ? "*:fill-white" : "*:fill-fangchunjia-green"
            }`}
          >
            <ToStartGraphic />
          </div>
        </button>
      </div>
    </div>
  );
}
