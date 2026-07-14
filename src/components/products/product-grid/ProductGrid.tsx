import { Product } from "@/interfaces";
import { ProductGridItem } from "./ProductGridItem";

interface Props {
  products: Product[];
}

export const ProductGrid = ({ products }: Props) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 lg:gap-4 mb-10 px-2 sm:px-0">
      {products.map((product, index) => (
        <ProductGridItem key={product.slug} product={product} index={index} />
      ))}
    </div>
  );
};
