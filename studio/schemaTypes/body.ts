import { defineArrayMember, defineField, defineType } from "sanity";

export const figure = defineType({
  name: "figure",
  title: "Image",
  type: "object",
  fields: [
    defineField({ name: "image", type: "image", title: "Image", options: { hotspot: false } }),
    defineField({ name: "src", type: "string", title: "Image path (older posts)", readOnly: true, hidden: ({ parent }) => !parent?.src }),
    defineField({ name: "alt", type: "text", rows: 2, title: "Description for screen readers", validation: (r) => r.required() }),
    defineField({ name: "caption", type: "string", title: "Caption" }),
  ],
  preview: { select: { title: "caption", subtitle: "alt", media: "image" }, prepare: (s) => ({ title: s.title || "Image", subtitle: s.subtitle, media: s.media }) },
});


/** Rich article body. The site renders each block type in components/PortableBody.tsx. */
export const body = defineType({
  name: "body",
  title: "Body",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [
        { title: "Paragraph", value: "normal" },
        { title: "Heading", value: "h2" },
        { title: "Subheading", value: "h3" },
        { title: "Quote", value: "blockquote" },
      ],
      lists: [
        { title: "Bullets", value: "bullet" },
        { title: "Numbers", value: "number" },
      ],
      marks: {
        decorators: [
          { title: "Bold", value: "strong" },
          { title: "Italic", value: "em" },
          { title: "Code", value: "code" },
        ],
        annotations: [
          defineArrayMember({
            name: "link",
            type: "object",
            title: "Link",
            fields: [defineField({ name: "href", type: "string", title: "URL or /path", validation: (r) => r.required() })],
          }),
        ],
      },
    }),
    defineArrayMember({ type: "figure" }),
    defineArrayMember({
      name: "terminal",
      title: "Terminal / code",
      type: "code",
      options: { withFilename: false, languageAlternatives: [
        { title: "Shell", value: "bash" },
        { title: "Text output", value: "text" },
        { title: "YAML", value: "yaml" },
        { title: "JSON", value: "json" },
        { title: "Python", value: "python" },
        { title: "JavaScript", value: "javascript" },
      ] },
    }),
    defineArrayMember({
      name: "fix",
      title: "The fix (peach box)",
      type: "object",
      fields: [
        defineField({
          name: "content",
          type: "array",
          title: "Content",
          of: [
            { type: "block", styles: [{ title: "Paragraph", value: "normal" }], lists: [], marks: { decorators: [{ title: "Bold", value: "strong" }, { title: "Code", value: "code" }], annotations: [{ name: "link", type: "object", title: "Link", fields: [{ name: "href", type: "string" }] }] } },
            { type: "code", name: "terminal", title: "Terminal / code" },
            { type: "figure" },
          ],
        }),
      ],
      preview: { prepare: () => ({ title: "The fix" }) },
    }),
    defineArrayMember({ type: "table", name: "table", title: "Table" }),
  ],
});
