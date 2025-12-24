"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { twMerge } from "tailwind-merge";

import { Undo, Redo, Bold, Italic, List, ListOrdered } from "lucide-react";

import Label from "../Label/Label";
import HelperText from "../HelperText/HelperText";

interface RichTextProps {
  id?: string;
  label?: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  wrapperClassName?: string;
  className?: string;
}

const ToolbarButton = ({
  onClick,
  active,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  children: React.ReactNode;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={twMerge(
      "p-1.5 rounded hover:bg-gray-100 text-sm transition",
      active ? "bg-gray-200 text-primary" : "text-gray-700"
    )}
  >
    {children}
  </button>
);

const RichText: React.FC<RichTextProps> = ({
  id,
  label,
  required,
  error,
  helperText,
  value,
  onChange,
  placeholder = "Type here...",
  wrapperClassName,
  className,
}) => {
  const editor = useEditor({
    immediatelyRender: false,
    content: value,
    extensions: [
      StarterKit.configure({
        bold: true,
        italic: true,
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    editorProps: {
      attributes: {
        class: "prose prose-sm max-w-none focus:outline-none min-h-[160px] p-3",
      },
    },
    onUpdate({ editor }) {
      onChange(editor.getHTML());
    },
  });

  return (
    <div className={twMerge("w-full flex flex-col gap-2", wrapperClassName)}>
      {label && (
        <Label htmlFor={id} required={required}>
          {label}
        </Label>
      )}

      <div
        className={twMerge(
          "rounded-md border bg-white transition-all overflow-hidden",
          error ? "border-red-500" : "border-[#EFEFEF]",
          "focus-within:border-primary focus-within:ring-1 focus-within:ring-primary",
          className
        )}
      >
        {/* Toolbar */}
        {editor && (
          <div className="flex items-center gap-1 border-b border-gray-200 px-2 py-1 bg-gray-50">
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleBold().run()}
              active={editor.isActive("bold")}
            >
              <Bold size={16} />
            </ToolbarButton>

            <ToolbarButton
              onClick={() => editor.chain().focus().toggleItalic().run()}
              active={editor.isActive("italic")}
            >
              <Italic size={16} />
            </ToolbarButton>

            <ToolbarButton
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              active={editor.isActive("bulletList")}
            >
              <List size={16} />
            </ToolbarButton>

            <ToolbarButton
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              active={editor.isActive("orderedList")}
            >
              <ListOrdered size={16} />
            </ToolbarButton>

            <div className="mx-2 w-px h-4 bg-gray-300" />

            <ToolbarButton onClick={() => editor.chain().focus().undo().run()}>
              <Undo size={16} />
            </ToolbarButton>

            <ToolbarButton onClick={() => editor.chain().focus().redo().run()}>
              <Redo size={16} />
            </ToolbarButton>
          </div>
        )}

        {/* Editor */}
        <EditorContent editor={editor} />
      </div>

      {(error || helperText) && (
        <HelperText variant={error ? "error" : "default"}>
          {error || helperText}
        </HelperText>
      )}
    </div>
  );
};

export default RichText;
