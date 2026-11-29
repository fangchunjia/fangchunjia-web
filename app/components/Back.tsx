import { Link } from "react-router";

// Labelled link up one level, e.g. from a project page back to /projects.
export default function Back({ to }: { to: string }) {
  return (
    <Link
      to={to}
      className="cursor-pointer transition text-sm font-medium py-1 px-2 text-accent"
    >
      Back
    </Link>
  );
}
