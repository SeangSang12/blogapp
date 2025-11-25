"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import TextAlign from "@tiptap/extension-text-align";
import { useEffect, useState } from "react";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write your content here...",
}: RichTextEditorProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3, 4, 5, 6],
        },
      }),
      Image.configure({
        inline: true,
        allowBase64: true,
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "text-teal-400 underline",
        },
      }),
      TextStyle,
      Color,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
    ],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-invert max-w-none focus:outline-none min-h-[300px] px-4 py-3 text-slate-200",
        "data-placeholder": placeholder,
      },
    },
  });

  // Update editor content when value prop changes
  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value);
    }
  }, [value, editor]);

  // Don't render until mounted (client-side only)
  if (!isMounted || !editor) {
    return (
      <div className="w-full rounded-md border border-white/10 bg-slate-950/40 px-3 py-2 min-h-[300px] flex items-center justify-center">
        <p className="text-slate-400">Loading editor...</p>
      </div>
    );
  }

  return (
    <div className="rich-text-editor rounded-md border border-white/10 bg-slate-950/40 overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 p-2 border-b border-white/10 bg-slate-900/60">
        {/* Text Formatting */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          disabled={!editor.can().chain().focus().toggleBold().run()}
          className={`px-2 py-1 rounded text-sm transition ${
            editor.isActive("bold")
              ? "bg-teal-500 text-white"
              : "text-slate-300 hover:bg-white/10"
          }`}
          title="Bold"
        >
          <strong>B</strong>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          disabled={!editor.can().chain().focus().toggleItalic().run()}
          className={`px-2 py-1 rounded text-sm transition ${
            editor.isActive("italic")
              ? "bg-teal-500 text-white"
              : "text-slate-300 hover:bg-white/10"
          }`}
          title="Italic"
        >
          <em>I</em>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={`px-2 py-1 rounded text-sm transition ${
            editor.isActive("underline")
              ? "bg-teal-500 text-white"
              : "text-slate-300 hover:bg-white/10"
          }`}
          title="Underline"
        >
          <u>U</u>
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          disabled={!editor.can().chain().focus().toggleStrike().run()}
          className={`px-2 py-1 rounded text-sm transition ${
            editor.isActive("strike")
              ? "bg-teal-500 text-white"
              : "text-slate-300 hover:bg-white/10"
          }`}
          title="Strikethrough"
        >
          <s>S</s>
        </button>

        <div className="w-px h-6 bg-white/10 mx-1" />

        {/* Headings */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          className={`px-2 py-1 rounded text-sm transition ${
            editor.isActive("heading", { level: 1 })
              ? "bg-teal-500 text-white"
              : "text-slate-300 hover:bg-white/10"
          }`}
          title="Heading 1"
        >
          H1
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={`px-2 py-1 rounded text-sm transition ${
            editor.isActive("heading", { level: 2 })
              ? "bg-teal-500 text-white"
              : "text-slate-300 hover:bg-white/10"
          }`}
          title="Heading 2"
        >
          H2
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={`px-2 py-1 rounded text-sm transition ${
            editor.isActive("heading", { level: 3 })
              ? "bg-teal-500 text-white"
              : "text-slate-300 hover:bg-white/10"
          }`}
          title="Heading 3"
        >
          H3
        </button>

        <div className="w-px h-6 bg-white/10 mx-1" />

        {/* Lists */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`px-2 py-1 rounded text-sm transition ${
            editor.isActive("bulletList")
              ? "bg-teal-500 text-white"
              : "text-slate-300 hover:bg-white/10"
          }`}
          title="Bullet List"
        >
          •
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`px-2 py-1 rounded text-sm transition ${
            editor.isActive("orderedList")
              ? "bg-teal-500 text-white"
              : "text-slate-300 hover:bg-white/10"
          }`}
          title="Numbered List"
        >
          1.
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={`px-2 py-1 rounded text-sm transition ${
            editor.isActive("blockquote")
              ? "bg-teal-500 text-white"
              : "text-slate-300 hover:bg-white/10"
          }`}
          title="Quote"
        >
          "
        </button>

        <div className="w-px h-6 bg-white/10 mx-1" />

        {/* Links and Images */}
        <button
          type="button"
          onClick={() => {
            const url = window.prompt("Enter URL:");
            if (url) {
              editor.chain().focus().setLink({ href: url }).run();
            }
          }}
          className={`px-2 py-1 rounded text-sm transition ${
            editor.isActive("link")
              ? "bg-teal-500 text-white"
              : "text-slate-300 hover:bg-white/10"
          }`}
          title="Link"
        >
          🔗
        </button>
        <button
          type="button"
          onClick={() => {
            const url = window.prompt("Enter image URL:");
            if (url) {
              editor.chain().focus().setImage({ src: url }).run();
            }
          }}
          className="px-2 py-1 rounded text-sm transition text-slate-300 hover:bg-white/10"
          title="Image"
        >
          🖼️
        </button>

        <div className="w-px h-6 bg-white/10 mx-1" />

        {/* Text Alignment */}
        <button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
          className={`px-2 py-1 rounded text-sm transition ${
            editor.isActive({ textAlign: "left" })
              ? "bg-teal-500 text-white"
              : "text-slate-300 hover:bg-white/10"
          }`}
          title="Align Left"
        >
          ⬅
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
          className={`px-2 py-1 rounded text-sm transition ${
            editor.isActive({ textAlign: "center" })
              ? "bg-teal-500 text-white"
              : "text-slate-300 hover:bg-white/10"
          }`}
          title="Align Center"
        >
          ⬌
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().setTextAlign("right").run()}
          className={`px-2 py-1 rounded text-sm transition ${
            editor.isActive({ textAlign: "right" })
              ? "bg-teal-500 text-white"
              : "text-slate-300 hover:bg-white/10"
          }`}
          title="Align Right"
        >
          ➡
        </button>

        <div className="w-px h-6 bg-white/10 mx-1" />

        {/* Clear Formatting */}
        <button
          type="button"
          onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()}
          className="px-2 py-1 rounded text-sm transition text-slate-300 hover:bg-white/10"
          title="Clear Formatting"
        >
          Clear
        </button>
      </div>

      {/* Editor Content */}
      <EditorContent
        editor={editor}
        className="prose prose-invert max-w-none"
      />
    </div>
  );
}
