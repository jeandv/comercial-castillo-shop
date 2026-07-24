import { useForm, useFieldArray } from "react-hook-form";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";

import { createUpdateProduct } from "@/actions";
import { useUIStore } from "@/store";
import { productSchema, type ProductFormData } from "@/lib/schemas/product.schema";
import { Product, ProductImage as ProductWithImage } from "@/interfaces";
import { useInvalidateAdminProducts } from "@/hooks/useAdminProductsQuery";

export const useProductForm = (product: Partial<Product> & { ProductImage?: ProductWithImage[] }) => {
  const router = useRouter();
  const invalidateProducts = useInvalidateAdminProducts();
  const setAdminProcessing = useUIStore(state => state.setAdminProcessing);

  const formMethods = useForm<ProductFormData>({
    resolver: zodResolver(productSchema) as any,
    mode: 'onChange',
    defaultValues: {
      ...product,
      costPrice: product.costPrice ?? 0,
      categoryId: product.categoryId ?? "",
      brandId: product.brandId ?? "",
      // @ts-ignore
      discount: product.discount ?? 0,
      // @ts-ignore
      discountEndDay: product.discountEndsAt ? new Date(product.discountEndsAt).getDate() : 0,
      // @ts-ignore
      discountEndMonth: product.discountEndsAt ? new Date(product.discountEndsAt).getMonth() + 1 : 0,
      // @ts-ignore
      discountEndTime: product.discountEndsAt ? `${String(new Date(product.discountEndsAt).getHours()).padStart(2, '0')}:${String(new Date(product.discountEndsAt).getMinutes()).padStart(2, '0')}` : "",
      tags: product.tags?.join(", "),
      attributes: Object.entries(product.attributes ?? {}).map(([name, values]) => ({
        name,
        values: (values as string[]).join(", ")
      })),
      images: undefined,
    },
  });

  const { control } = formMethods;

  const { fields, append, remove } = useFieldArray({
    control,
    name: "attributes"
  });

  const onSubmit = async (data: ProductFormData) => {
    setAdminProcessing('loading');
    const formData = new FormData();

    const { images, attributes, ...productToSave } = data;

    if (product.id) {
      formData.append("id", product.id ?? "");
    }

    formData.append("title", productToSave.title);
    formData.append("slug", productToSave.slug);
    formData.append("description", productToSave.description);
    formData.append("price", productToSave.price.toString());
    formData.append("costPrice", productToSave.costPrice.toString());
    formData.append("inStock", productToSave.inStock.toString());
    formData.append("tags", productToSave.tags);
    formData.append("categoryId", productToSave.categoryId ?? "");
    formData.append("brandId", productToSave.brandId ?? "");
    formData.append("discount", (productToSave.discount || 0).toString());

    if (productToSave.discount && productToSave.discount > 0) {
      const year = new Date().getFullYear();
      // Meses en JS son 0-11, restamos 1 al mes seleccionado
      const date = new Date(year, (productToSave.discountEndMonth as number) - 1, productToSave.discountEndDay as number);
      const [hours, minutes] = (productToSave.discountEndTime as string).split(':');
      date.setHours(Number(hours), Number(minutes), 0, 0);
      formData.append("discountEndsAt", date.toISOString());
    } else {
      // Si no hay descuento, enviamos cadena vacía para que el backend lo limpie si existía
      formData.append("discountEndsAt", "");
    }

    // Transform attributes array to JSON object
    const attributesJson: Record<string, string[]> = {};
    attributes.forEach(attr => {
      if (attr.name.trim() !== "") {
        attributesJson[attr.name.trim()] = attr.values.split(',').map(v => v.trim()).filter(v => v !== "");
      }
    });
    formData.append("attributes", JSON.stringify(attributesJson));

    if (images) {
      for (let i = 0; i < images.length; i++) {
        formData.append('images', images[i]);
      }
    }

    const result = await createUpdateProduct(formData);

    if (!result.ok) {
      setAdminProcessing('error');
      // El servidor ya explica qué falló (slug duplicado, validación, etc.).
      alert(result.message ?? 'Producto no se pudo actualizar');
      return;
    }

    setAdminProcessing('success');
    invalidateProducts();
    router.replace(`/admin/product/${result.product?.slug}`);
  };

  return {
    ...formMethods,
    fields,
    append,
    remove,
    onSubmit
  };
};
