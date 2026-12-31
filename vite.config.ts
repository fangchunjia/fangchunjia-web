import { reactRouter } from "@react-router/dev/vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import { sentryCloudflareVitePlugin } from "@sentry/cloudflare/vite";
import {
  sentryReactRouter,
  type SentryReactRouterBuildOptions,
} from "@sentry/react-router/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import svgr from "vite-plugin-svgr";

// Source map upload. Needs SENTRY_AUTH_TOKEN in the build environment, or in
// the gitignored .env.sentry-build-plugin locally; without it the build still
// succeeds and skips the upload.
const sentryConfig: SentryReactRouterBuildOptions = {
  org: "fangchunjia",
  project: "fangchunjia-web",
  authToken: process.env.SENTRY_AUTH_TOKEN,
};

export default defineConfig((config) => ({
  plugins: [
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    tailwindcss(),
    reactRouter(),
    svgr({
      svgrOptions: {
        svgo: true,
        svgoConfig: {
          plugins: [{ name: "removeAttrs", params: { attrs: "fill" } }],
        },
      },
    }),
    // Wraps the Worker entry (workers/app.ts) with workers/instrument.server.ts.
    sentryCloudflareVitePlugin(),
    sentryReactRouter(sentryConfig, config),
  ],
  resolve: {
    tsconfigPaths: true,
  },
  optimizeDeps: {
    exclude: ["@sentry/react-router"],
  },
}));
