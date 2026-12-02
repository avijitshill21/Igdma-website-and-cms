import Image from "next/image";
import type { ReactNode } from "react";
import {
  isSafeHttpOrRelativeUrl,
  tiptapDocumentSchema,
} from "@/server/validators/blog";
import type { TiptapDocument, TiptapMark, TiptapNode } from "@/types/blog";

function renderTextWithMarks(
  text: string,
  marks: TiptapMark[] | undefined,
  key: string
): ReactNode {
  if (!marks || marks.length === 0) {
    return text;
  }

  return marks.reduce<ReactNode>((acc, mark, index) => {
    const markKey = `${key}-m-${index}`;
    switch (mark.type) {
      case "bold":
        return <strong key={markKey}>{acc}</strong>;
      case "italic":
        return <em key={markKey}>{acc}</em>;
      case "strike":
        return <s key={markKey}>{acc}</s>;
      case "code":
        return (
          <code
            key={markKey}
            className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.875em] text-navy-900"
          >
            {acc}
          </code>
        );
      case "link": {
        const href =
          typeof mark.attrs?.href === "string" ? mark.attrs.href : "";
        if (!isSafeHttpOrRelativeUrl(href)) {
          return acc;
        }
        const isExternal = href.startsWith("http");
        return (
          <a
            key={markKey}
            href={href}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer nofollow" : undefined}
            className="font-medium text-electric-600 underline decoration-electric-500/40 underline-offset-2 hover:text-navy-900"
          >
            {acc}
          </a>
        );
      }
      default:
        return acc;
    }
  }, text);
}

function renderNode(node: TiptapNode, key: string): ReactNode {
  const children = Array.isArray(node.content)
    ? node.content.map((child, idx) => renderNode(child, `${key}-${idx}`))
    : null;

  switch (node.type) {
    case "text":
      return renderTextWithMarks(node.text ?? "", node.marks, key);

    case "hardBreak":
      return <br key={key} />;

    case "horizontalRule":
      return <hr key={key} className="my-8 border-slate-200" />;

    case "paragraph":
      return (
        <p key={key} className="text-base leading-relaxed text-slate-700">
          {children}
        </p>
      );

    case "heading": {
      const level = Number(node.attrs?.level ?? 2);
      if (level === 1) {
        return (
          <h1
            key={key}
            className="mt-8 font-heading text-3xl font-bold tracking-tight text-navy-900"
          >
            {children}
          </h1>
        );
      }
      if (level === 3) {
        return (
          <h3
            key={key}
            className="mt-6 font-heading text-xl font-bold text-navy-900"
          >
            {children}
          </h3>
        );
      }
      if (level >= 4) {
        return (
          <h4
            key={key}
            className="mt-5 font-heading text-lg font-semibold text-navy-900"
          >
            {children}
          </h4>
        );
      }
      return (
        <h2
          key={key}
          className="mt-8 font-heading text-2xl font-bold tracking-tight text-navy-900"
        >
          {children}
        </h2>
      );
    }

    case "bulletList":
      return (
        <ul
          key={key}
          className="list-disc space-y-2 pl-6 text-base leading-relaxed text-slate-700"
        >
          {children}
        </ul>
      );

    case "orderedList":
      return (
        <ol
          key={key}
          className="list-decimal space-y-2 pl-6 text-base leading-relaxed text-slate-700"
        >
          {children}
        </ol>
      );

    case "listItem":
      return <li key={key}>{children}</li>;

    case "blockquote":
      return (
        <blockquote
          key={key}
          className="rounded-r-2xl border-l-4 border-electric-500 bg-surface-subtle px-5 py-4 text-base italic leading-relaxed text-navy-900"
        >
          {children}
        </blockquote>
      );

    case "codeBlock": {
      const codeText = (node.content ?? [])
        .map((c) => c.text ?? "")
        .join("");
      return (
        <pre
          key={key}
          className="overflow-x-auto rounded-2xl bg-navy-950 p-5 font-mono text-xs leading-relaxed text-slate-100 sm:text-sm"
        >
          <code>{codeText}</code>
        </pre>
      );
    }

    case "image": {
      const src = typeof node.attrs?.src === "string" ? node.attrs.src : "";
      if (!isSafeHttpOrRelativeUrl(src)) return null;
      const alt =
        typeof node.attrs?.alt === "string" ? node.attrs.alt : "";
      const caption =
        typeof node.attrs?.title === "string" ? node.attrs.title : "";

      return (
        <figure key={key} className="my-6 space-y-2">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            <Image
              src={src}
              alt={alt || caption || "Article image"}
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
          </div>
          {caption ? (
            <figcaption className="text-center text-xs text-slate-500">
              {caption}
            </figcaption>
          ) : null}
        </figure>
      );
    }

    case "table":
      return (
        <div
          key={key}
          className="my-6 overflow-x-auto rounded-2xl border border-slate-200"
        >
          <table className="w-full border-collapse text-left text-sm">
            <tbody>{children}</tbody>
          </table>
        </div>
      );

    case "tableRow":
      return (
        <tr key={key} className="border-b border-slate-200 last:border-b-0">
          {children}
        </tr>
      );

    case "tableHeader":
      return (
        <th
          key={key}
          className="bg-slate-50 px-4 py-2.5 font-heading text-xs font-semibold uppercase tracking-wider text-navy-900"
        >
          {children}
        </th>
      );

    case "tableCell":
      return (
        <td key={key} className="px-4 py-2.5 text-slate-700 align-top">
          {children}
        </td>
      );

    default:
      return null;
  }
}

interface TiptapContentRendererProps {
  document: TiptapDocument;
}

/**
 * Validated, XSS-safe React AST renderer for Tiptap rich-text articles.
 * Validates the document against `tiptapDocumentSchema` before rendering.
 */
export function TiptapContentRenderer({
  document,
}: TiptapContentRendererProps) {
  const parsed = tiptapDocumentSchema.safeParse(document);
  if (!parsed.success) {
    return null;
  }

  return (
    <div className="space-y-5">
      {parsed.data.content.map((node, idx) =>
        renderNode(node, `tiptap-${idx}`)
      )}
    </div>
  );
}
