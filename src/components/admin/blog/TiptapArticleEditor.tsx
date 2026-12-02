"use client";

import { useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import LinkExtension from "@tiptap/extension-link";
import ImageExtension from "@tiptap/extension-image";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Strikethrough,
  Table as TableIcon,
  Undo2,
} from "lucide-react";
import { MediaPickerModal } from "@/components/admin/media/MediaPickerModal";
import type { TiptapDocument } from "@/types/blog";

interface TiptapArticleEditorProps {
  initialContent: TiptapDocument;
  onChange: (doc: TiptapDocument) => void;
}

function ToolbarBtn({
  active,
  onClick,
  label,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`rounded-lg p-1.5 text-xs font-semibold transition ${
        active
          ? "bg-navy-900 text-white"
          : "text-slate-600 hover:bg-slate-100 hover:text-navy-900"
      }`}
    >
      {children}
    </button>
  );
}

export function TiptapArticleEditor({
  initialContent,
  onChange,
}: TiptapArticleEditorProps) {
  const [imagePickerOpen, setImagePickerOpen] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
      }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: "noopener noreferrer nofollow",
          class: "text-electric-600 underline",
        },
      }),
      ImageExtension.configure({
        inline: false,
        allowBase64: false,
      }),
      Table.configure({
        resizable: false,
      }),
      TableRow,
      TableHeader,
      TableCell,
      Placeholder.configure({
        placeholder: "Write your IGDMA article using headings, lists, tables, blockquotes, images, and code blocks...",
      }),
    ],
    content: initialContent,
    editorProps: {
      attributes: {
        class:
          "prose prose-slate max-w-none min-h-[380px] p-5 focus:outline-none text-sm leading-relaxed text-slate-800 [&_h2]:font-heading [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-navy-900 [&_h2]:mt-6 [&_h3]:font-heading [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-navy-900 [&_h3]:mt-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_blockquote]:border-l-4 [&_blockquote]:border-electric-500 [&_blockquote]:pl-4 [&_blockquote]:italic [&_pre]:rounded-xl [&_pre]:bg-navy-950 [&_pre]:p-4 [&_pre]:text-slate-100 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-slate-300 [&_td]:p-2 [&_th]:border [&_th]:border-slate-300 [&_th]:bg-slate-100 [&_th]:p-2 [&_th]:font-semibold",
      },
    },
    onUpdate: ({ editor: instance }) => {
      onChange(instance.getJSON() as TiptapDocument);
    },
  });

  if (!editor) {
    return (
      <div className="min-h-[420px] rounded-2xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-500">
        Loading Tiptap editor...
      </div>
    );
  }

  function setLink() {
    if (!editor) return;
    const previousUrl = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Enter link URL (https://... or /path):", previousUrl ?? "https://");
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 p-2">
        <ToolbarBtn
          active={editor.isActive("heading", { level: 2 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          label="Heading 2"
        >
          <Heading2 className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("heading", { level: 3 })}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 3 }).run()
          }
          label="Heading 3"
        >
          <Heading3 className="h-4 w-4" />
        </ToolbarBtn>

        <span className="mx-1 h-5 w-px bg-slate-200" />

        <ToolbarBtn
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
          label="Bold"
        >
          <Bold className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          label="Italic"
        >
          <Italic className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("strike")}
          onClick={() => editor.chain().focus().toggleStrike().run()}
          label="Strikethrough"
        >
          <Strikethrough className="h-4 w-4" />
        </ToolbarBtn>

        <span className="mx-1 h-5 w-px bg-slate-200" />

        <ToolbarBtn
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          label="Bullet List"
        >
          <List className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          label="Ordered List"
        >
          <ListOrdered className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          label="Blockquote"
        >
          <Quote className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("codeBlock")}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          label="Code Block"
        >
          <Code className="h-4 w-4" />
        </ToolbarBtn>

        <span className="mx-1 h-5 w-px bg-slate-200" />

        <ToolbarBtn
          active={editor.isActive("link")}
          onClick={setLink}
          label="Insert / Edit Link"
        >
          <Link2 className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          onClick={() => setImagePickerOpen(true)}
          label="Insert Image with Caption"
        >
          <ImagePlus className="h-4 w-4" />
        </ToolbarBtn>
        <ToolbarBtn
          active={editor.isActive("table")}
          onClick={() =>
            editor
              .chain()
              .focus()
              .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
              .run()
          }
          label="Insert Table"
        >
          <TableIcon className="h-4 w-4" />
        </ToolbarBtn>

        {editor.isActive("table") ? (
          <div className="ml-1 flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-1.5 py-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => editor.chain().focus().addRowAfter().run()}
              className="px-1 text-slate-700 hover:text-electric-600"
            >
              +Row
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().addColumnAfter().run()}
              className="px-1 text-slate-700 hover:text-electric-600"
            >
              +Col
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().deleteTable().run()}
              className="px-1 text-red-600 hover:underline"
            >
              Del Table
            </button>
          </div>
        ) : null}

        <div className="ml-auto flex items-center gap-1">
          <ToolbarBtn
            onClick={() => editor.chain().focus().undo().run()}
            label="Undo"
          >
            <Undo2 className="h-4 w-4" />
          </ToolbarBtn>
          <ToolbarBtn
            onClick={() => editor.chain().focus().redo().run()}
            label="Redo"
          >
            <Redo2 className="h-4 w-4" />
          </ToolbarBtn>
        </div>
      </div>

      <EditorContent editor={editor} />

      <MediaPickerModal
        isOpen={imagePickerOpen}
        acceptTypes={["image"]}
        onClose={() => setImagePickerOpen(false)}
        onSelect={(url, alt) => {
          const caption =
            window.prompt(
              "Optional image caption (leave blank for none):",
              alt || ""
            ) ?? "";
          editor
            .chain()
            .focus()
            .setImage({
              src: url,
              alt: alt || caption || "Article image",
              title: caption.trim() || undefined,
            })
            .run();
          setImagePickerOpen(false);
        }}
      />
    </div>
  );
}
