#!/usr/bin/env node
// Converts content/posts/*.mdx and content/pages/*.mdx into Sanity documents.
//
//   node scripts/mdx-to-sanity.mjs
//
// Writes:
//   migration/sanity-documents.json   documents to import (posts with draft: true become Sanity drafts)
//   migration/fixture.json            the same content in the shape the site's GROQ queries return,
//                                     for building offline with SANITY_FIXTURE=migration/fixture.json
//
// Images live in Cloudflare R2 at /images/... (scripts/media-push.sh); documents point at them with coverSrc / figure.src.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import matter from "gray-matter";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import { toString } from "mdast-util-to-string";

const root = process.cwd();
const key = () => crypto.randomBytes(6).toString("hex");
const parse = (src) => unified().use(remarkParse).use(remarkGfm).use(remarkMdx).parse(src);

/** Inline mdast nodes -> Portable Text spans + markDefs. */
function inline(nodes, marks = [], markDefs = []) {
  const spans = [];
  for (const n of nodes) {
    switch (n.type) {
      case "text":
        spans.push({ _type: "span", _key: key(), text: n.value.replace(/\n/g, " "), marks: [...marks] });
        break;
      case "inlineCode":
        spans.push({ _type: "span", _key: key(), text: n.value, marks: [...marks, "code"] });
        break;
      case "strong":
        spans.push(...inline(n.children, [...marks, "strong"], markDefs).spans);
        break;
      case "emphasis":
        spans.push(...inline(n.children, [...marks, "em"], markDefs).spans);
        break;
      case "link": {
        const k = key();
        markDefs.push({ _type: "link", _key: k, href: n.url });
        spans.push(...inline(n.children, [...marks, k], markDefs).spans);
        break;
      }
      case "break":
        spans.push({ _type: "span", _key: key(), text: "\n", marks: [...marks] });
        break;
      default:
        if ("children" in n) spans.push(...inline(n.children, marks, markDefs).spans);
        else if ("value" in n) spans.push({ _type: "span", _key: key(), text: String(n.value), marks: [...marks] });
    }
  }
  return { spans, markDefs };
}

function textBlock(children, style = "normal", extra = {}) {
  const { spans, markDefs } = inline(children);
  return { _type: "block", _key: key(), style, markDefs, children: spans.length ? spans : [{ _type: "span", _key: key(), text: "", marks: [] }], ...extra };
}

const attr = (n, name) => n.attributes?.find((a) => a.name === name)?.value;

/** Block-level mdast nodes -> Portable Text blocks. */
function blocks(nodes, level = 1) {
  const out = [];
  for (const n of nodes) {
    switch (n.type) {
      case "paragraph": {
        // A paragraph holding only a JSX element (e.g. <Shot/> inline) is that element.
        if (n.children.length === 1 && n.children[0].type === "mdxJsxTextElement") out.push(...blocks([{ ...n.children[0], type: "mdxJsxFlowElement" }]));
        else out.push(textBlock(n.children));
        break;
      }
      case "heading":
        out.push(textBlock(n.children, n.depth <= 2 ? "h2" : "h3"));
        break;
      case "blockquote":
        for (const c of n.children) if (c.type === "paragraph") out.push(textBlock(c.children, "blockquote"));
        break;
      case "list":
        for (const item of n.children) {
          const [first, ...rest] = item.children;
          if (first?.type === "paragraph") out.push(textBlock(first.children, "normal", { listItem: n.ordered ? "number" : "bullet", level }));
          for (const r of rest) out.push(...(r.type === "list" ? blocks([r], level + 1) : blocks([r], level)));
        }
        break;
      case "code":
        out.push({ _type: "terminal", _key: key(), language: n.lang || "bash", code: n.value });
        break;
      case "table":
        out.push({
          _type: "table",
          _key: key(),
          rows: n.children.map((row) => ({
            _type: "tableRow",
            _key: key(),
            // Cells are plain strings; keep `code` spans as backticks (the site renders them as code).
            cells: row.children.map((cell) => cellText(cell.children)),
          })),
        });
        break;
      case "mdxJsxFlowElement":
        if (n.name === "Shot") out.push({ _type: "figure", _key: key(), src: attr(n, "src"), alt: attr(n, "alt") ?? "", caption: attr(n, "caption") });
        else if (n.name === "Fix") out.push({ _type: "fix", _key: key(), content: blocks(n.children) });
        else console.warn(`  ! skipped <${n.name}>`);
        break;
      case "thematicBreak":
      case "html":
      case "mdxjsEsm":
      case "mdxFlowExpression":
        break;
      default:
        console.warn(`  ! skipped ${n.type}`);
    }
  }
  return out;
}

function cellText(children) {
  return children.map((c) => (c.type === "inlineCode" ? "`" + c.value + "`" : "children" in c ? cellText(c.children) : c.value ?? "")).join("");
}

const ptText = (bs) =>
  bs
    .map((b) => (b._type === "block" ? b.children.map((c) => c.text).join("") : b._type === "fix" ? ptText(b.content) : ""))
    .join("\n\n");

const dateOnly = (d) => new Date(d).toISOString().slice(0, 10);

const docs = [];
const fixture = { posts: [], pages: [] };

for (const f of fs.readdirSync(path.join(root, "content/posts")).filter((f) => f.endsWith(".mdx") && !f.startsWith("_"))) {
  const slug = f.replace(/\.mdx$/, "");
  console.log("post", slug);
  const { data, content } = matter(fs.readFileSync(path.join(root, "content/posts", f), "utf8"));
  const body = blocks(parse(content).children);
  const doc = {
    _id: `${data.draft ? "drafts." : ""}post-${slug}`,
    _type: "post",
    title: data.title,
    slug: { _type: "slug", current: slug },
    deck: data.deck,
    date: dateOnly(data.date),
    section: data.section,
    level: data.level,
    tags: data.tags ?? [],
    body,
    reviewerNote: data.reviewerNote,
    hidden: false,
    coverSrc: data.image || undefined,
    coverAlt: data.imageAlt || undefined,
    verdict: data.verdict,
    testedOn: (data.testedOn ?? []).map((t) => ({ _type: "testResult", _key: key(), distro: t.distro, version: String(t.version), verdict: t.verdict })),
    ciUrl: data.ciUrl,
  };
  docs.push(JSON.parse(JSON.stringify(doc)));
  if (!data.draft) {
    const { _id, _type, slug: s, testedOn, ...rest } = doc;
    fixture.posts.push(JSON.parse(JSON.stringify({ ...rest, slug, testedOn: testedOn.map(({ distro, version, verdict }) => ({ distro, version, verdict })), plainText: ptText(body) })));
  }
}

for (const f of fs.readdirSync(path.join(root, "content/pages")).filter((f) => f.endsWith(".mdx"))) {
  const slug = f.replace(/\.mdx$/, "");
  console.log("page", slug);
  const { data, content } = matter(fs.readFileSync(path.join(root, "content/pages", f), "utf8"));
  const body = blocks(parse(content).children);
  docs.push(
    JSON.parse(JSON.stringify({ _id: `page-${slug}`, _type: "page", title: data.title, slug: { _type: "slug", current: slug }, description: data.description, eyebrow: data.eyebrow, updated: dateOnly(data.updated), body })),
  );
  fixture.pages.push(JSON.parse(JSON.stringify({ slug, title: data.title, description: data.description, eyebrow: data.eyebrow, updated: dateOnly(data.updated), body })));
}

fs.mkdirSync(path.join(root, "migration"), { recursive: true });
fs.writeFileSync(path.join(root, "migration/sanity-documents.json"), JSON.stringify(docs, null, 2));
fs.writeFileSync(path.join(root, "migration/fixture.json"), JSON.stringify(fixture, null, 2));
console.log(`\n${docs.length} documents → migration/sanity-documents.json`);
