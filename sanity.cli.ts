// Only here so the Sanity CLI (`npm run typegen`) can find the project root.
// The Studio itself lives in github.com/fangchunjia/fangchunjia-studio.
import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: { projectId: "bhisrdlp", dataset: "production" },
});
