import { inter } from "@/config/fonts";

import "./globals.css";
import { Providers } from "@/components";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    template: "%s - Jeandv | Shop",
    default: "Home - Jeandv | Shop",
  },
  description: "Una tienda virtual de productos",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
