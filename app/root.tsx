import { useState } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

import type { Route } from "./+types/root";
import "./app.css";
import Background from "./components/Background";
import Cover from "./components/Cover";

// Session cookie (no expiry) marking the intro as seen. A cookie rather than
// sessionStorage so the server can leave Cover out of the HTML; otherwise it
// would flash on every reload before the client could remove it.
const INTRO_SEEN_COOKIE = "intro_seen=1";

// Publish the request origin so child routes can build absolute canonical /
// og:url values inside their `meta()` via `rootOrigin(matches)`.
export function loader({ request }: Route.LoaderArgs) {
  const cookies = request.headers.get("Cookie")?.split("; ") ?? [];
  return {
    origin: new URL(request.url).origin,
    introSeen: cookies.includes(INTRO_SEEN_COOKIE),
  };
}

// Title for errors that match no route (e.g. an unknown URL). Routes with their
// own `meta()` override this.
export function meta({ error }: Route.MetaArgs) {
  if (!error) return [];
  const isNotFound = isRouteErrorResponse(error) && error.status === 404;
  return [{ title: isNotFound ? "Page not found | Chunjia Fang" : "Error" }];
}

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          // viewport-fit=cover: the page runs under the notch and home
          // indicator; the safe-area spacing in app.css keeps content clear.
          content="width=device-width, initial-scale=1, viewport-fit=cover"
        />
        <Meta />
        <Links />
      </head>
      <body>
        <Background />
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App({ loaderData }: Route.ComponentProps) {
  const [isCoverUp, setIsCoverUp] = useState(!loaderData.introSeen);
  const onCoverComplete = () => {
    document.cookie = `${INTRO_SEEN_COOKIE}; path=/; SameSite=Lax`;
    setIsCoverUp(false);
  };

  return (
    <>
      {isCoverUp && <Cover onComplete={onCoverComplete} />}
      {/* Keep the page under the cover out of reach of focus and clicks. */}
      <div className="contents" inert={isCoverUp}>
        <Outlet context={{ isCoverUp }} />
      </div>
    </>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "🐰";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 container mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
