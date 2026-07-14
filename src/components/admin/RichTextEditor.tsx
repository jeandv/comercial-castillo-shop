"use client";

import dynamic from "next/dynamic";
import React from "react";
import "react-quill/dist/quill.snow.css";

const ReactQuill = dynamic(() => import("react-quill"), {
  ssr: false,
  loading: () => <div className="h-64 bg-slate-50 animate-pulse rounded-md" />,
});

interface Props {
  value: string;
  onChange: (content: string) => void;
  placeholder?: string;
}

const modules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["link", "clean"],
  ],
};

const formats = [
  "header",
  "bold",
  "italic",
  "underline",
  "strike",
  "list",
  "bullet",
  "link",
];

export const RichTextEditor = ({ value, onChange, placeholder }: Props) => {
  return (
    <div className="rich-text-editor ring-1 ring-slate-200 rounded-md overflow-hidden focus-within:ring-2 focus-within:ring-primary-300 transition-all">
      <style jsx global>{`
        .ql-toolbar.ql-snow {
          border: none !important;
          border-bottom: 1px solid #f1f5f9 !important;
          background: #f8fafc;
          padding: 12px !important;
        }
        .ql-container.ql-snow {
          border: none !important;
          min-height: 250px;
          font-family: inherit;
        }
        .ql-editor {
          font-size: 0.95rem;
          line-height: 1.45;
          color: #1e293b;
        }
        /* Quill inserta bloques <p> por línea: evitamos márgenes "gigantes" al hacer Enter */
        .ql-editor p {
          margin: 0;
        }
        .ql-editor p + p {
          margin-top: 0.5rem;
        }
        /* Asegura padding consistente dentro del editor */
        .ql-editor {
          padding: 12px 14px;
        }
        .ql-editor.ql-blank::before {
          color: #94a3b8;
          font-style: normal;
        }
      `}</style>
      <ReactQuill
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        formats={formats}
        placeholder={placeholder || "Escribe el contenido aquí..."}
      />
    </div>
  );
};
