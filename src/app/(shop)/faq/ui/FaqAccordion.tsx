"use client";

import { useState } from "react";
import { IoChevronDownOutline } from "react-icons/io5";
import { sanitizeRichTextHtml } from "@/lib/security/sanitize-html";

type FaqCategory = {
  id: string;
  title: string;
  items: {
    id: string;
    question: string;
    answer: string;
  }[];
};

export const FaqAccordion = ({ categories }: { categories: FaqCategory[] }) => {
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({});

  if (categories.length === 0) {
    return (
      <div className="rounded-md border border-slate-100 bg-white p-10 text-center shadow-premium">
        <p className="text-sm font-bold text-slate-400">No hay preguntas frecuentes publicadas todavía.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      {categories.map((category) => (
        <section key={category.id} className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900">{category.title}</h2>
          <div className="overflow-hidden rounded-md border border-slate-100 bg-white shadow-premium">
            {category.items.map((item) => {
              const isOpen = !!openItems[item.id];
              return (
                <div key={item.id} className="border-b border-slate-100 last:border-b-0">
                  <button
                    type="button"
                    onClick={() => setOpenItems((state) => ({ ...state, [item.id]: !isOpen }))}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-slate-900 hover:bg-slate-50"
                    aria-expanded={isOpen}
                  >
                    <span>{item.question}</span>
                    <IoChevronDownOutline
                      className={`h-5 w-5 flex-shrink-0 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
                    />
                  </button>
                  {isOpen && (
                    <div
                      className="description-content px-5 pb-5 text-sm text-slate-600"
                      dangerouslySetInnerHTML={{ __html: sanitizeRichTextHtml(item.answer) }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
};
