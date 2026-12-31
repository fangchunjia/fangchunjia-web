import { defineCloudflareOptions } from "@sentry/cloudflare";

// Sentry options for the Worker. `sentryCloudflareVitePlugin` (vite.config.ts)
// reads this default export and wraps the Worker entry (workers/app.ts) with it.
export default defineCloudflareOptions(() => ({
  dsn: "https://9022e8dde566bc8bc8061c1ef2bbbe05@o4510920203894784.ingest.de.sentry.io/4511593740435536",
  // "development" under `npm run dev`, "production" for builds, so dev errors
  // and traces can be filtered out in Sentry.
  environment: import.meta.env.MODE,
  // Every visit is traced: at portfolio traffic, sampling would leave too few
  // traces to spot a slow load. Lower this if the Sentry span quota runs short.
  tracesSampleRate: 1.0,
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
}));
