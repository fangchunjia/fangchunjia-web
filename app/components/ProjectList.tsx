import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { $activeProject, $hoveredProject } from "~/stores/ui";
import type { ProjectInfo } from "~/types/project";
import applyAccentColor from "~/utils/applyAccentColor";
import DistortedText from "./DistortedText";

export default function ProjectList({ projects }: { projects: ProjectInfo[] }) {
  const committed = useRef<string | null>(null);
  const DEFAULT_ACCENT_COLOR = "#000";

  const handleProjectClick = (p: ProjectInfo) => {
    $activeProject.set(p);
    committed.current = p.accentColor.hex || DEFAULT_ACCENT_COLOR;
    applyAccentColor(p.accentColor.hex || DEFAULT_ACCENT_COLOR);
  };

  useEffect(() => {
    applyAccentColor(DEFAULT_ACCENT_COLOR);
  }, []);

  return (
    <ul className="flex flex-col">
      {projects.map((p) => (
        <li key={p.slug.current} className="w-fit">
          <Link
            to={`/projects/${p.slug.current}`}
            className="text-accent"
            onClick={() => handleProjectClick(p)}
          >
            <div
              // Mouse events, like the projects layout's listener, so this
              // handler runs first for the same move (React's root listener
              // before window), for a mouse and for a tap alike.
              onMouseMove={() => {
                $hoveredProject.set(p);
                applyAccentColor(p.accentColor.hex || DEFAULT_ACCENT_COLOR);
              }}
              onMouseLeave={() => {
                // When moving between adjacent items the next item's mousemove
                // can fire before this leave; guard so a stale leave doesn't
                // clobber the hover that already took over.
                if ($hoveredProject.get()?._id !== p._id) return;
                $hoveredProject.set(null);
                applyAccentColor(committed.current);
              }}
            >
              <div className="font-medium">
                <ProjectListTitle title={p.title} />
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function ProjectListTitle({ title }: { title: string }) {
  return (
    <DistortedText
      as="span"
      preset="strong"
      className="block text-lg leading-6"
    >
      {title}
    </DistortedText>
  );
}
