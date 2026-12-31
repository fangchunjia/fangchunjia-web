import * as Sentry from "@sentry/react-router/cloudflare";
import type { HandleErrorFunction } from "react-router";
import { ServerRouter, isRouteErrorResponse } from "react-router";
import { renderToReadableStream } from "react-dom/server";

// Renders with `renderToReadableStream` (Workers have no Node streams), waits
// for all content for bots and SPA Mode, and injects Sentry's trace meta tags
// so the browser's pageload continues the server's trace.
const handleRequest: ReturnType<typeof Sentry.createSentryHandleRequest> =
  Sentry.createSentryHandleRequest({ ServerRouter, renderToReadableStream });
export default handleRequest;

const sentryHandleError = Sentry.createSentryHandleError({ logErrors: false });

// Server error logging and reporting. Skips 404s: an unknown URL (often a bot
// probing `/wp-admin` and the like) would otherwise log "No route matches URL"
// with a stack trace and open a Sentry issue, burying real errors. The 404 page
// itself is unaffected.
export const handleError: HandleErrorFunction = (error, args) => {
  if (args.request.signal.aborted) return;
  if (isRouteErrorResponse(error) && error.status === 404) return;
  // Internal error responses wrap the original Error, which has the stack.
  const inner =
    isRouteErrorResponse(error) && "error" in error ? error.error : undefined;
  console.error(inner ?? error);
  return sentryHandleError(error, args);
};
