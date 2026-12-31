import { motion } from "motion/react";
import { type ComponentType } from "react";
import { NavLink, useLocation } from "react-router";
import HomeGraphic from "~/assets/graphics/home.svg?react";
import AboutGraphic from "~/assets/graphics/about.svg?react";
import ProjectsGraphic from "~/assets/graphics/projects.svg?react";
import Back from "./Back";

type NavItem = {
  title: string;
  to: string;
  Graphic: ComponentType;
  parentClassName: string;
  graphicClassName: string;
};

const navItems: NavItem[] = [
  {
    title: "Projects",
    to: "/projects",
    Graphic: ProjectsGraphic,
    // pl-nav-inset: page content on desktop starts where this graphic starts.
    parentClassName: "pl-nav-inset pt-1 pr-1 pb-1",
    graphicClassName: "*:fill-accent",
  },
  {
    title: "Home",
    to: "/",
    Graphic: HomeGraphic,
    parentClassName: "pl-3 pr-1 pb-1",
    graphicClassName: "*:fill-accent",
  },
  {
    title: "About",
    to: "/about",
    Graphic: AboutGraphic,
    parentClassName: "pl-2 pt-1 pr-1 pb-1",
    graphicClassName: "*:fill-accent",
  },
];

// Index of the nav item for the current page, or -1.
function useActiveIndex() {
  const location = useLocation();
  return navItems.findIndex((e) =>
    e.to === "/"
      ? location.pathname === "/"
      : location.pathname.startsWith(e.to),
  );
}

// Where the Back link goes, or null when there is none: shown on a child of any
// non-root nav item (e.g. "/projects/foo" goes back to "/projects"), but not on
// the nav item roots themselves.
function useBackPath(): string | null {
  const location = useLocation();
  const isChild = navItems.some(
    (e) => e.to !== "/" && location.pathname.startsWith(`${e.to}/`),
  );
  return isChild ? location.pathname.replace(/\/[^/]+\/?$/, "") || "/" : null;
}

function NavItem({ item, distance }: { item: NavItem; distance: number }) {
  const { Graphic } = item;

  return (
    <motion.div
      className="relative shrink-0 flex flex-col items-start overflow-hidden h-full w-32"
      initial={{
        // Start with the max blur and transparency (opacity)
        filter: `blur(${navItems.length - 1}px)`,
        opacity: 0.8,
      }}
      animate={{
        filter: `blur(${distance ? 1 : 0}px)`,
        opacity: distance ? 0.8 : 1,
      }}
      transition={{ duration: 0 }}
    >
      <div>
        <NavLink
          to={item.to}
          aria-label={item.title}
          className={`block w-fit *:w-full *:transition *:fill-accent *:overflow-visible h-fit ${item.parentClassName}`}
        >
          <div className={`w-full ${item.graphicClassName}`} aria-hidden="true">
            <Graphic />
          </div>
        </NavLink>
      </div>
    </motion.div>
  );
}

// The three nav graphics, blurred by their distance from the current page.
// The surrounding <nav> (row or column) belongs to each layout.
function NavItems() {
  const activeIndex = useActiveIndex();
  return navItems.map((item, index) => (
    <NavItem
      key={item.to}
      item={item}
      distance={Math.abs(activeIndex - index)}
    />
  ));
}

// Desktop nav: the three graphics in a row, plus Back on child pages. Hidden in
// the mobile layout, where <MobileNav> takes over.
export default function Nav() {
  const backPath = useBackPath();

  return (
    <nav aria-label="Primary" className="hidden md:flex w-96 relative">
      <NavItems />
      {backPath && (
        <div className="absolute top-0 left-[224px] text-sm">
          <Back to={backPath} />
        </div>
      )}
    </nav>
  );
}

// Mobile nav: a "Menu" button that opens the same three graphics in a native
// popover (top layer, closes on outside tap and Esc, sets aria-expanded on
// the button). Back stays next to the button. Hidden from `md` up.
export function MobileNav() {
  const backPath = useBackPath();

  return (
    <div className="md:hidden ml-auto flex items-start gap-2 pr-gutter text-sm font-medium text-accent">
      {backPath && <Back to={backPath} />}
      <button type="button" popoverTarget="mobile-nav" className="py-1 px-2">
        Menu
      </button>
      <div
        id="mobile-nav"
        popover="auto"
        // Close on any link tap, including the current page's (no navigation
        // happens then, so closing on a path change would leave it open).
        onClick={(e) => {
          if ((e.target as Element).closest("a")) e.currentTarget.hidePopover();
        }}
        // Reset the UA popover box (centered, bordered) to a full-width panel
        // under the header.
        className="fixed inset-x-0 top-header bottom-auto m-0 w-full max-w-none h-auto border-0 p-0 pb-4 bg-fangchunjia-gray text-accent"
      >
        <nav aria-label="Primary" className="flex flex-col pl-gutter">
          <NavItems />
        </nav>
      </div>
    </div>
  );
}
