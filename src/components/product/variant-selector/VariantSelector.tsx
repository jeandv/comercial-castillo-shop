import clsx from "clsx";
import type { CSSProperties } from "react";

interface Props {
  attributes: Record<string, string[]>;
  selectedOptions: Record<string, string>;
  onOptionChanged: (name: string, value: string) => void;
}

export const VariantSelector = ({
  attributes,
  selectedOptions,
  onOptionChanged,
}: Props) => {
  const attributeNames = Object.keys(attributes);

  if (attributeNames.length === 0) return null;

  return (
    <div className="flex flex-col space-y-6">
      {attributeNames.map((name, groupIndex) => (
        <div
          key={name}
          className="motion-reveal"
          style={{ "--motion-delay": `${groupIndex * 45}ms` } as CSSProperties}
        >
          <h3 className="text-xs font-medium uppercase tracking-widest text-slate-400 mb-3">
            {name}
          </h3>
          <div className="flex flex-wrap gap-3">
            {attributes[name].map((value, index) => (
              <button
                key={value}
                onClick={() => onOptionChanged(name, value)}
                className={clsx(
                  "motion-list-item rounded-md border px-5 py-2 text-sm font-medium shadow-sm transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-[var(--ease-out-emil)] active:scale-95",
                  {
                    "bg-primary-600 text-white border-primary-600 shadow-primary-200":
                      selectedOptions[name] === value,
                    "bg-white text-slate-600 border-slate-200 hover:border-primary-300 hover:bg-primary-50":
                      selectedOptions[name] !== value,
                  },
                )}
                style={{ "--motion-delay": `${index * 30}ms` } as CSSProperties}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
