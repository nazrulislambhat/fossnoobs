import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { codeInput } from "@sanity/code-input";
import { table } from "@sanity/table";
import { schemaTypes } from "./schemaTypes";
import { structure } from "./structure";

export default defineConfig({
  name: "fossnoobs",
  title: "FossNoobs",
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || "4ax1ewfz",
  dataset: process.env.SANITY_STUDIO_DATASET || "production",
  plugins: [structureTool({ structure }), codeInput(), table(), visionTool()],
  schema: { types: schemaTypes },
  document: {
    // Site pages are a fixed set; don't offer them in the global "Create" menu.
    newDocumentOptions: (prev) => prev.filter((t) => t.templateId !== "page"),
  },
});
