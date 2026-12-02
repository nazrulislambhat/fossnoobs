import { defineField, defineType } from "sanity";

export const page = defineType({
  name: "page",
  title: "Site page",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", description: "fossnoobs.com/<slug>/", options: { source: "title" }, validation: (r) => r.required() }),
    defineField({ name: "description", type: "text", rows: 2 }),
    defineField({ name: "eyebrow", type: "string" }),
    defineField({ name: "updated", title: "Last updated", type: "date", validation: (r) => r.required() }),
    defineField({ name: "body", type: "body" }),
  ],
  preview: { select: { title: "title", subtitle: "slug.current" } },
});
