import { PortableText, type PortableTextComponents, type PortableTextBlock } from "@portabletext/react";
import { imageUrl } from "@/lib/sanity";
import { Fix, H2, H3, Shot, Table as TableWrap, Terminal } from "./Mdx";

type Figure = { image?: { asset?: { _ref?: string; url?: string } }; src?: string; alt: string; caption?: string };
type Code = { code?: string; language?: string };
type Table = { rows?: { _key: string; cells: string[] }[] };

/** Table cells are plain strings; `backticks` mark inline code. */
function Cell({ text }: { text: string }) {
  return <>{text.split(/(`[^`]+`)/).map((part, i) => (part.startsWith("`") && part.endsWith("`") && part.length > 1 ? <code key={i}>{part.slice(1, -1)}</code> : part))}</>;
}

const components: PortableTextComponents = {
  block: {
    h2: ({ children }) => <H2>{children}</H2>,
    h3: ({ children }) => <H3>{children}</H3>,
    blockquote: ({ children }) => <blockquote>{children}</blockquote>,
  },
  marks: {
    code: ({ children }) => <code>{children}</code>,
    link: ({ value, children }) => {
      const href: string = value?.href ?? "#";
      const external = /^https?:\/\//.test(href) && !href.startsWith("https://fossnoobs.com");
      return (
        <a href={href} {...(external ? { target: "_blank", rel: "noopener" } : {})}>
          {children}
        </a>
      );
    },
  },
  types: {
    figure: ({ value }: { value: Figure }) => {
      const src = imageUrl(value.image, 2400) ?? value.src;
      return src ? <Shot src={src} alt={value.alt} caption={value.caption} /> : null;
    },
    terminal: ({ value }: { value: Code }) => <Terminal code={value.code ?? ""} />,
    code: ({ value }: { value: Code }) => <Terminal code={value.code ?? ""} />,
    fix: ({ value }: { value: { content?: PortableTextBlock[] } }) => (
      <Fix>
        <PortableText value={value.content ?? []} components={components} />
      </Fix>
    ),
    table: ({ value }: { value: Table }) => {
      const [head, ...rows] = value.rows ?? [];
      if (!head) return null;
      return (
        <TableWrap>
          <thead>
            <tr>{head.cells.map((c, i) => <th key={i}><Cell text={c} /></th>)}</tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r._key}>{r.cells.map((c, i) => <td key={i}><Cell text={c} /></td>)}</tr>
            ))}
          </tbody>
        </TableWrap>
      );
    },
  },
};

/** `sponsored`: outside links get rel="sponsored", as Google asks for paid posts. */
export function PortableBody({ blocks, sponsored = false }: { blocks: PortableTextBlock[]; sponsored?: boolean }) {
  if (!sponsored) return <PortableText value={blocks} components={components} />;
  const paid: PortableTextComponents = {
    ...components,
    marks: {
      ...components.marks,
      link: ({ value, children }) => {
        const href: string = value?.href ?? "#";
        const external = /^https?:\/\//.test(href) && !href.startsWith("https://fossnoobs.com");
        return (
          <a href={href} {...(external ? { target: "_blank", rel: "sponsored noopener" } : {})}>
            {children}
          </a>
        );
      },
    },
  };
  return <PortableText value={blocks} components={paid} />;
}
