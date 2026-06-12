"use client";

import dynamic from "next/dynamic";
import { useMemo } from "react";
import "jodit/es2021/jodit.min.css";

const JoditEditor = dynamic(() => import("jodit-react"), { ssr: false });

type AdminJoditEditorProps = {
  value: string;
  onChange: (value: string) => void;
};

export function AdminJoditEditor({ value, onChange }: AdminJoditEditorProps) {
  const config = useMemo(
    () => ({
      readonly: false,
      height: 420,
      language: "ru",
      toolbarButtonSize: "middle" as const,
      askBeforePasteHTML: false,
      defaultActionOnPaste: "insert_clear_html" as const,
      uploader: { insertImageAsBase64URI: false },
      allowPaste: true,
    }),
    [],
  );

  return (
    <div className="admin-jodit rounded-xl border border-neutral-border overflow-hidden">
      <JoditEditor value={value} config={config} onChange={onChange} />
    </div>
  );
}
