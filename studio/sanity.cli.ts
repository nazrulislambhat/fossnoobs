import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || "4ax1ewfz",
    dataset: process.env.SANITY_STUDIO_DATASET || "production",
  },
  // Hosted at https://fossnoobs.sanity.studio
  studioHost: "fossnoobs",
  deployment: { autoUpdates: true },
});
