// Text-distortion wrapper. Renders any element (default <span>) with the SVG
// warp filter applied, keeping the text as real, selectable, SEO-visible DOM
// underneath. The look comes from a named preset in app/lib/distortPresets.ts.
//
// Each element renders its own <filter> right after it:
// - Seed: a preset without a `seed` gets one per element, derived from React's
//   useId(): a different wave per element, yet identical on server and client
//   (no hydration mismatch, no flash). A preset `seed` freezes one pattern.
// - Mobile: a preset with a distinct `mobileScale` also renders a mobile
//   filter. SVG filter attributes can't follow a media query, so both are
//   rendered and the [data-distort] rule in app.css picks one at md.

import {
  useId,
  type CSSProperties,
  type ComponentPropsWithoutRef,
  type ElementType,
  type ReactNode,
} from "react";
import {
  DISTORT_PRESETS,
  resolveDistortConfig,
  type DistortConfig,
  type DistortPreset,
} from "~/lib/distortPresets";

// Deterministic string -> small int, so a per-instance useId() yields a stable,
// SSR-safe, well-spread seed (feTurbulence seeds are integers).
function hashSeed(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++)
    h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0;
  return Math.abs(h) % 100000;
}

// The mobile layout's settings, or null when it uses the full filter.
function mobileConfig(config: DistortConfig): DistortConfig | null {
  const { scale, mobileScale } = resolveDistortConfig(config);
  return mobileScale === undefined || mobileScale === scale
    ? null
    : { ...config, scale: mobileScale };
}

type DistortedTextOwnProps = {
  as?: ElementType;
  preset: DistortPreset;
  children?: ReactNode;
};

type DistortedTextProps<T extends ElementType> = DistortedTextOwnProps &
  Omit<ComponentPropsWithoutRef<T>, keyof DistortedTextOwnProps>;

export default function DistortedText<T extends ElementType = "span">({
  as,
  preset,
  children,
  style,
  ...rest
}: DistortedTextProps<T>) {
  const Tag = (as ?? "span") as ElementType;
  const rawId = useId();
  const id = `distortx-${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;

  const presetConfig: DistortConfig = DISTORT_PRESETS[preset];
  const config = {
    ...presetConfig,
    seed: presetConfig.seed ?? hashSeed(rawId),
  };
  const mobile = mobileConfig(config);
  const mobileId = mobile ? `${id}-mobile` : id;

  // The [data-distort] rule in app.css applies one of the two ids. An incoming
  // style.filter is dropped: it would override that rule, and applying our
  // filter is the point.
  const { filter: _ignored, ...restStyle } = (style ?? {}) as CSSProperties;

  return (
    <>
      <Tag
        data-distort=""
        style={
          {
            ...restStyle,
            "--distort": `url(#${id})`,
            "--distort-mobile": `url(#${mobileId})`,
          } as CSSProperties
        }
        {...rest}
      >
        {children}
      </Tag>
      {/* NOT display:none, which breaks filter references in some browsers:
          zero-size, out of the flow and the accessibility tree instead. */}
      <svg
        aria-hidden="true"
        focusable="false"
        style={{ position: "absolute", width: 0, height: 0 }}
      >
        <defs>
          <DistortFilter id={id} config={config} />
          {mobile && <DistortFilter id={mobileId} config={mobile} />}
        </defs>
      </svg>
    </>
  );
}

/** One <filter> element (feTurbulence -> optional blur -> displacement). */
function DistortFilter({ id, config }: { id: string; config: DistortConfig }) {
  const c = resolveDistortConfig(config);
  const [fx, fy] = Array.isArray(c.baseFrequency)
    ? c.baseFrequency
    : [c.baseFrequency, c.baseFrequency];
  const displaceIn = c.blur > 0 ? "BLURRED" : "SourceGraphic";

  return (
    // Expanded region so large scale/blur doesn't clip glyph edges.
    <filter
      id={id}
      x="-20%"
      y="-20%"
      width="140%"
      height="140%"
      colorInterpolationFilters="sRGB"
    >
      <feTurbulence
        type={c.type}
        baseFrequency={`${fx} ${fy}`}
        numOctaves={c.numOctaves}
        seed={c.seed}
        result="NOISE"
      />
      {c.blur > 0 && (
        <feGaussianBlur
          in="SourceGraphic"
          stdDeviation={c.blur}
          result="BLURRED"
        />
      )}
      <feDisplacementMap
        in={displaceIn}
        in2="NOISE"
        scale={c.scale}
        xChannelSelector={c.xChannelSelector}
        yChannelSelector={c.yChannelSelector}
      />
    </filter>
  );
}
