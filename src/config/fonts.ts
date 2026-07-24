import { Inter } from "next/font/google";

export const inter = Inter({ subsets: ["latin"] });

// El título usa la MISMA fuente que el resto del texto (Inter) para un look
// cohesivo. La jerarquía la dan el tamaño y el peso, no una fuente distinta.
export const titleFont = inter;