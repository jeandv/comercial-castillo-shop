"use server";

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export const deleteProduct = async (id: string) => {
  try {
    // 1. Verificar si el producto tiene órdenes
    const orderItem = await prisma.orderItem.findFirst({
      where: { productId: id },
    });

    if (orderItem) {
      // Si tiene órdenes, lo "archivamos" (archivado lógico)
      await prisma.product.update({
        where: { id },
        data: { isActive: false },
      });
      
      revalidatePath("/admin/products");
      revalidatePath(`/admin/product/${id}`);
      revalidatePath("/");
      
      return {
        ok: true,
        message: "Producto archivado correctamente (tenía órdenes asociadas)",
      };
    }

    // 2. Si no tiene órdenes, lo borramos definitivamente
    // Primero borrar las imágenes de la base de datos (Prisma Cascade debería manejarlo si está configurado, pero lo aseguramos)
    await prisma.productImage.deleteMany({
      where: { productId: id }
    });

    await prisma.product.delete({
      where: { id },
    });

    revalidatePath("/admin/products");
    revalidatePath("/");

    return {
      ok: true,
      message: "Producto eliminado definitivamente",
    };
  } catch (error) {
    console.log(error);
    return {
      ok: false,
      message: "No se pudo eliminar el producto",
    };
  }
};
