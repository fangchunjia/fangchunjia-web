import * as Sentry from "@sentry/react-router";
import { startTransition, StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { isRouteErrorResponse } from "react-router";
import { HydratedRouter } from "react-router/dom";

Sentry.init({
  dsn: "https://9022e8dde566bc8bc8061c1ef2bbbe05@o4510920203894784.ingest.de.sentry.io/4511593740435536",
  // "development" under `npm run dev`, "production" for builds, so dev errors
  // and traces can be filtered out in Sentry.
  environment: import.meta.env.MODE,
  // Turns off collection of data that could identify visitors. Adjust per category:
  // https://docs.sentry.io/platforms/javascript/configuration/options/#dataCollection
  dataCollection: {
    userInfo: false,
    graphQL: { document: false, variables: false },
    genAI: { inputs: false, outputs: false },
    databaseQueryData: false,
    queues: false,
    httpBodies: [],
    httpHeaders: { deny: ["forwarded", "-ip", "remote-", "via", "-user"] },
    cookies: { deny: ["forwarded", "-ip", "remote-", "via", "-user"] },
    urlQueryParams: { deny: ["forwarded", "-ip", "remote-", "via", "-user"] },
  },
  integrations: [Sentry.reactRouterTracingIntegration()],
  // Every visit is traced: at portfolio traffic, sampling would leave too few
  // traces to spot a slow load. Lower this if the Sentry span quota runs short.
  tracesSampleRate: 1.0,
});

// Reports router errors to Sentry, except 404s, which only render the "Page not
// found" page. Matches handleError in entry.server.tsx.
const onRouterError: typeof Sentry.sentryOnError = (error, info) => {
  if (isRouteErrorResponse(error) && error.status === 404) return;
  Sentry.sentryOnError(error, info);
};

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <HydratedRouter onError={onRouterError} />
    </StrictMode>,
  );
});
