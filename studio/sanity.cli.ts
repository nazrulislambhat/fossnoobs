import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || "4ax1ewfz",
    dataset: process.env.SANITY_STUDIO_DATASET || "production",
  },
  // Hosted at https://fossnoobs-studio.sanity.studio ("fossnoobs" was taken)
  studioHost: "fossnoobs-studio",
  deployment: { autoUpdates: true },
});
