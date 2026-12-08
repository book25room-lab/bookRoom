"use client";

import dynamic from "next/dynamic";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), { ssr: false });

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export function MarkdownEditor({ value, onChange }: MarkdownEditorProps) {
  return (
    <div data-color-mode="dark" className="overflow-hidden rounded-2xl">
      <MDEditor
        value={value}
        onChange={(value) => onChange(value || "")}
        preview="edit"
        hideToolbar={false}
        visibleDragbar={false}
        height={400}
        textareaProps={{
          placeholder: `
## Про що книжка?

Гаррі Поттер усе життя жив у комірчині під сходами...

## Чому варто прочитати?

- Магічний світ
- Атмосфера дива
- Таємниці`,
        }}
      />
    </div>
  );
}
