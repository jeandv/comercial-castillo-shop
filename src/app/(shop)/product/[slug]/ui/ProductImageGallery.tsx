"use client";

import { useState } from "react";
import Image from "next/image";
import type { CSSProperties } from "react";

interface Props {
  images: string[];
  title: string;
}

export function ProductImageGallery({ images, title }: Props) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 50, y: 50 });

  const getImageUrl = (image: string) =>
    image.startsWith("http") ? image : `/products/${image}`;

  const mainImageUrl = getImageUrl(
    images[selectedIndex] ?? images[0] ?? "no-image.jpg",
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return;
    const { left, top, width, height } =
      e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setMousePosition({ x, y });
  };

  const toggleZoom = () => setIsZoomed(!isZoomed);

  const handleMouseLeave = () => {
    setIsZoomed(false);
  };

  return (
    <div className="relative w-full lg:max-w-[36.8125rem]">
      <div className="flex flex-col items-start gap-6 relative z-20">
        {/* Imagen principal */}
        <div className="relative flex gap-4 w-full">
          <div
            className={`relative flex h-[20rem] w-full aspect-square items-center justify-center overflow-hidden rounded-md bg-white transition-[box-shadow,transform] duration-200 ease-[var(--ease-out-emil)] sm:h-auto ${isZoomed ? "cursor-zoom-out shadow-xl shadow-slate-200/60" : "cursor-zoom-in"}`}
            role="button"
            tabIndex={0}
            aria-label="Imagen principal del producto"
            onClick={toggleZoom}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            <div className="relative h-full w-full overflow-hidden rounded-[0.75rem]">
              <Image
                key={mainImageUrl}
                alt={title}
                src={mainImageUrl}
                fill
                priority
                className={`animate-fade-in rounded-md object-contain object-center opacity-100 transition-transform duration-200 ease-[var(--ease-out-emil)] ${isZoomed ? "scale-[2.5]" : "scale-100"}`}
                style={
                  isZoomed
                    ? {
                        transformOrigin: `${mousePosition.x}% ${mousePosition.y}%`,
                      }
                    : { transformOrigin: "center center" }
                }
                sizes="(max-width: 36rem) 20rem, (max-width: 48rem) 30rem, (max-width: 62rem) 35rem, 36.8125rem"
              />
            </div>
          </div>
        </div>

        {/* Thumbnails */}
        <div className="relative w-full">
          <div className="flex w-full items-center justify-start gap-3 overflow-x-auto px-4 box-border">
            {images.map((image, index) => (
              <button
                key={index}
                onClick={() => {
                  setSelectedIndex(index);
                  setIsZoomed(false);
                }}
                className={`
                  motion-list-item relative flex sm:w-[8.25rem] sm:h-[8.25rem] w-[5rem] h-[5rem]
                  items-center justify-center rounded-md border bg-white
                  overflow-hidden transition-[border-color,box-shadow,transform] duration-150 ease-[var(--ease-out-emil)]
                  hover:border-[#003793] flex-shrink-0 cursor-pointer
                  active:scale-[0.98]
                  ${index === selectedIndex ? "border-[#003793]" : "border-[#dbe5fa]"}
                `}
                style={{ "--motion-delay": `${index * 35}ms` } as CSSProperties}
                aria-label={`Vista previa ${index + 1}`}
                aria-pressed={index === selectedIndex}
              >
                <div className="absolute inset-0 p-2">
                  <div className="relative w-full h-full">
                    <div className="relative h-full w-full overflow-hidden rounded-md">
                      <Image
                        alt={`Vista previa ${index + 1}`}
                        src={getImageUrl(image)}
                        fill
                        loading="lazy"
                        className="opacity-100 rounded-md"
                        style={{
                          objectFit: "contain",
                          objectPosition: "center center",
                          transition: "opacity 180ms var(--ease-out-emil)",
                        }}
                        sizes="(max-width: 576px) 4.5rem, 8.25rem"
                      />
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
