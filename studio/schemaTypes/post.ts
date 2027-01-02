import { defineField, defineType } from "sanity";

export const SECTIONS = [
  { title: "Start Here", value: "start-here" },
  { title: "News", value: "news" },
  { title: "Guides", value: "guides" },
  { title: "Distros", value: "distros" },
  { title: "Apps", value: "apps" },
  { title: "Deep Dives", value: "deep-dives" },
];
const VERDICTS = [
  { title: "✓ Works", value: "works" },
  { title: "~ Works with fix", value: "works-with-fix" },
  { title: "✕ Broken", value: "broken" },
];

export const post = defineType({
  name: "post",
  title: "Post",
  type: "document",
  groups: [
    { name: "story", title: "Story", default: true },
    { name: "cover", title: "Cover" },
    { name: "lab", title: "Lab results" },
  ],
  fields: [
    defineField({ name: "title", type: "string", group: "story", validation: (r) => r.required().max(110) }),
    defineField({
      name: "slug",
      type: "slug",
      group: "story",
      description: "The post's address: fossnoobs.com/posts/<slug>/. Don't change it after publishing.",
      options: { source: "title", maxLength: 80 },
      validation: (r) => r.required(),
    }),
    defineField({ name: "deck", title: "Deck", type: "text", rows: 3, group: "story", description: "One or two sentences under the title. Also used for search results and social previews.", validation: (r) => r.required().max(300) }),
    defineField({ name: "date", type: "date", group: "story", initialValue: () => new Date().toISOString().slice(0, 10), validation: (r) => r.required() }),
    defineField({ name: "section", type: "string", group: "story", options: { list: SECTIONS, layout: "radio", direction: "horizontal" }, validation: (r) => r.required() }),
    defineField({
      name: "level",
      type: "string",
      group: "story",
      options: { list: [{ title: "Beginner", value: "beginner" }, { title: "Intermediate", value: "intermediate" }, { title: "Advanced", value: "advanced" }], layout: "radio", direction: "horizontal" },
    }),
    defineField({ name: "tags", type: "array", of: [{ type: "string" }], group: "story", options: { layout: "tags" } }),
    defineField({ name: "body", type: "body", group: "story", validation: (r) => r.required() }),
    defineField({ name: "reviewerNote", title: "Note from the FossNoobs team", type: "text", rows: 3, group: "story" }),
    defineField({
      name: "postType",
      title: "Post type",
      type: "string",
      group: "story",
      initialValue: "regular",
      options: {
        list: [
          { title: "Regular", value: "regular" },
          { title: "Sponsored", value: "sponsored" },
          { title: "Guest post", value: "guest" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      description: "Sponsored and guest posts get a corner tab on their thumbnail everywhere on the site.",
    }),
    defineField({
      name: "sponsor",
      title: "Sponsor",
      type: "object",
      group: "story",
      hidden: ({ document }) => document?.postType !== "sponsored",
      options: { collapsible: false },
      fields: [
        defineField({
          name: "name",
          title: "Sponsor name",
          type: "string",
          validation: (r) =>
            r.custom((v, ctx) => ((ctx.document as { postType?: string })?.postType === "sponsored" && !v ? "A sponsored post needs the sponsor's name." : true)),
        }),
        defineField({ name: "url", title: "Sponsor link", type: "url", description: "Shown in the disclosure with rel=\"sponsored\"." }),
        defineField({
          name: "disclosure",
          title: "Disclosure wording (optional)",
          type: "text",
          rows: 2,
          description: "Leave blank for: \"<Sponsor> paid for this post. They did not see it before it was published, and our editorial policy applies as usual.\"",
        }),
      ],
    }),
    defineField({
      name: "guestAuthor",
      title: "Guest author",
      type: "object",
      group: "story",
      hidden: ({ document }) => document?.postType !== "guest",
      options: { collapsible: false },
      fields: [
        defineField({
          name: "name",
          title: "Name",
          type: "string",
          validation: (r) =>
            r.custom((v, ctx) => ((ctx.document as { postType?: string })?.postType === "guest" && !v ? "A guest post needs the author's name." : true)),
        }),
        defineField({ name: "bio", title: "Short bio", type: "text", rows: 2, description: "One or two sentences, shown at the end of the post." }),
        defineField({ name: "url", title: "Their website or profile", type: "url" }),
      ],
    }),
    defineField({
      name: "hidden",
      title: "Hide from the site",
      type: "boolean",
      group: "story",
      initialValue: false,
      description: "Keeps a published post off fossnoobs.com. Unpublished drafts never appear anyway.",
    }),

    defineField({ name: "cover", title: "Cover image (1920×1080)", type: "image", group: "cover" }),
    defineField({ name: "coverSrc", title: "Cover path (older posts)", type: "string", group: "cover", readOnly: true, hidden: ({ document }) => !document?.coverSrc }),
    defineField({ name: "coverAlt", title: "Cover description (not used on the site)", description: "Covers are abstract art, so the site gives them empty alt text. Leave this blank.", type: "text", rows: 2, group: "cover" }),
    defineField({ name: "socialImage", title: "Instagram image (4:5, optional)", type: "image", group: "cover" }),

    defineField({ name: "verdict", type: "string", group: "lab", options: { list: VERDICTS }, description: "Only for guides tested in the lab." }),
    defineField({
      name: "testedOn",
      title: "Tested on",
      type: "array",
      group: "lab",
      of: [
        {
          type: "object",
          name: "testResult",
          fields: [
            { name: "distro", type: "string" },
            { name: "version", type: "string" },
            { name: "verdict", type: "string", options: { list: VERDICTS } },
          ],
          preview: { select: { title: "distro", subtitle: "version", v: "verdict" }, prepare: (s) => ({ title: `${s.title} ${s.subtitle ?? ""}`, subtitle: s.v }) },
        },
      ],
    }),
    defineField({ name: "ciUrl", title: "Test run link", type: "url", group: "lab" }),
  ],
  orderings: [{ title: "Newest", name: "dateDesc", by: [{ field: "date", direction: "desc" }] }],
  preview: {
    select: { title: "title", section: "section", date: "date", media: "cover", hidden: "hidden", postType: "postType" },
    prepare: ({ title, section, date, media, hidden, postType }) => ({
      title,
      subtitle: [
        hidden ? "Hidden" : null,
        postType === "sponsored" ? "Sponsored" : postType === "guest" ? "Guest post" : null,
        SECTIONS.find((s) => s.value === section)?.title,
        date,
      ]
        .filter(Boolean)
        .join(" · "),
      media,
    }),
  },
});
