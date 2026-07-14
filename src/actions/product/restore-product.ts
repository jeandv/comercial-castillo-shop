"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export const restoreProduct = async (id: string) => {
  try {
    await prisma.product.update({
      where: { id },
      data: { isActive: true },
    });
    
    revalidatePath("/admin/products");
    revalidatePath("/");
    
    return {
      ok: true,
      message: "Producto restaurado correctamente",
    };
  } catch (error) {
    console.log(error);
    return {
      ok: false,
      message: "No se pudo restaurar el producto",
    };
  }
};
