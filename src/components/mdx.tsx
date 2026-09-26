import { compile, run } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import Link from "next/link";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import type { MDXComponents } from "mdx/types";
import { FullBleed, Inline, Notebook, Polaroid, Float, Duo, Trio, Gallery, Caption } from "./journal/media";
import { ExternalLink } from "./ui/external-link";

function Anchor({ href = "", children }: { href?: string; children?: React.ReactNode }) {
  if (href.startsWith("/") || href.startsWith("#")) {
    return <Link href={href}>{children}</Link>;
  }
  return (
    <ExternalLink href={href} showArrow>
      {children}
    </ExternalLink>
  );
}

const components: MDXComponents = {
  a: Anchor as MDXComponents["a"],
  img: ({ src, alt }) => <Inline src={String(src)} alt={alt ?? ""} />,
  hr: () => <hr className="notebook-rule" />,
  // Journal image system — usable directly in .mdx
  FullBleed,
  Inline,
  Notebook,
  Polaroid,
  Float,
  Duo,
  Trio,
  Gallery,
  Caption,
};

/**
 * Compiles and renders MDX body content on the server with the journal
 * component set. Uses @mdx-js/mdx directly for reliable prop threading.
 */
export async function Mdx({ source }: { source: string }) {
  const code = String(
    await compile(source, {
      outputFormat: "function-body",
      remarkPlugins: [remarkGfm],
      rehypePlugins: [rehypeSlug],
    }),
  );
  const { default: Content } = await run(code, {
    ...runtime,
    baseUrl: import.meta.url,
  });
  return <Content components={components} />;
}
