"use client";

import { IoLogoWhatsapp } from "react-icons/io5";
import { cn } from "@/utils";

interface Props {
  href: string;
  label?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  onClick?: () => void;
}

/**
 * Botón de WhatsApp reutilizable.
 * Siempre abre en nueva pestaña para no interrumpir el flujo del usuario.
 */
export const WhatsAppButton = ({
  href,
  label = "Pedir ahora",
  size = "md",
  className,
  onClick,
}: Props) => {
  return (
    <a
      href={href}
      onClick={onClick}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200",
        "bg-[#25D366] hover:bg-[#20BD5C] text-white border-2 border-[#25D366] hover:border-[#20BD5C]",
        !className && "w-full rounded-md px-4 py-3 text-sm",
        size === "sm" && !className && "text-xs px-3 py-2",
        size === "lg" && !className && "h-[60px] text-lg",
        className,
      )}
    >
      <span>{label}</span>
      <IoLogoWhatsapp
        size={size === "sm" ? 16 : size === "lg" ? 24 : 20}
        className="flex-shrink-0"
      />
    </a>
  );
};
