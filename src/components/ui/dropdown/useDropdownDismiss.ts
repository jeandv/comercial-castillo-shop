"use client";

import { useEffect, type RefObject } from "react";

interface UseDropdownDismissOptions<T extends HTMLElement> {
  isOpen: boolean;
  containerRef: RefObject<T>;
  onClose: () => void;
}

export const useDropdownDismiss = <T extends HTMLElement>({
  isOpen,
  containerRef,
  onClose,
}: UseDropdownDismissOptions<T>) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [containerRef, isOpen, onClose]);
};
