"use client";

import { usePathname } from "next/navigation";

interface Props {
  children: React.ReactNode;
  className?: string;
}

export const ShopContainer = ({ children, className = "" }: Props) => {
  const pathname = usePathname();

  // Check if the current path is an admin route
  const isAdminRoute = pathname.includes("/admin");
  const maxWidthClass = isAdminRoute ? "max-w-[1440px]" : "max-w-[1200px]";

  return (
    <section
      className={`flex-grow w-full mx-auto px-4 sm:px-10 mb-10 ${maxWidthClass} ${className}`}
    >
      {children}
    </section>
  );
};
