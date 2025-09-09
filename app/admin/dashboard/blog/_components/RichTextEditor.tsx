// app/admin/dashboard/blog/_components/RichTextEditor.tsx
"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Toolbar } from "./Toolbar";

interface RichTextEditorProps {
  content: string;
  onChange: (richText: string) => void;
}

export function RichTextEditor({ content, onChange }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit.configure()],
    content: content,
    // --- THIS IS THE FIX ---
    immediatelyRender: false,
    // --- END FIX ---
    editorProps: {
      attributes: {
        class: "rounded-md border min-h-[250px] border-input bg-background p-4 prose dark:prose-invert",
      },
    },
    onUpdate({ editor }) {
      onChange(editor.getHTML());
    },
  });

  return (
    <div className="flex flex-col justify-stretch gap-2">
      <Toolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}