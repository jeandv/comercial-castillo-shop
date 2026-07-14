"use client";

import type { CSSProperties } from "react";
import { IoTimeOutline, IoCloseOutline, IoTrashOutline } from "react-icons/io5";

interface SearchHistoryPanelProps {
  history: string[];
  onSelect: (term: string) => void;
  onRemove: (term: string) => void;
  onClearAll: () => void;
}

export function SearchHistoryPanel({
  history,
  onSelect,
  onRemove,
  onClearAll,
}: SearchHistoryPanelProps) {
  if (history.length === 0) return null;

  return (
    <div>
      <div className="flex items-center justify-between px-4 pt-3 pb-1.5">
        <div className="flex items-center gap-2">
          <IoTimeOutline size={13} className="text-slate-400" />
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
            Búsquedas recientes
          </p>
        </div>
        <button
          type="button"
          onClick={onClearAll}
          className="flex items-center gap-1 text-[10px] text-slate-400 hover:text-red-500 transition-colors duration-150"
        >
          <IoTrashOutline size={11} />
          Borrar todo
        </button>
      </div>

      <ul className="divide-y divide-slate-50">
        {history.map((term, index) => (
          <li
            key={term}
            className="motion-list-item"
            style={{ "--motion-delay": `${index * 30}ms` } as CSSProperties}
          >
            <div className="group flex items-center justify-between px-4 py-2 transition-colors duration-150 ease-[var(--ease-out-emil)] hover:bg-slate-50">
              <button
                type="button"
                onClick={() => onSelect(term)}
                className="flex-1 flex items-center gap-2.5 text-left min-w-0"
              >
                <IoTimeOutline
                  size={14}
                  className="text-slate-300 group-hover:text-slate-400 flex-shrink-0"
                />
                <span className="truncate text-sm text-slate-600 transition-colors duration-150 ease-[var(--ease-out-emil)] group-hover:text-primary-600">
                  {term}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onRemove(term)}
                className="ml-2 flex-shrink-0 rounded-full p-1 text-slate-300 transition-[background-color,color,transform] duration-150 ease-[var(--ease-out-emil)] hover:bg-slate-100 hover:text-slate-500 active:scale-95"
                aria-label={`Eliminar "${term}" del historial`}
              >
                <IoCloseOutline size={13} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
