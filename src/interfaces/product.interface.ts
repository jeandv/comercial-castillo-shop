export interface Product {
  id: string;
  description: string;
  images: string[];
  inStock: number;
  price: number;
  costPrice?: number;
  slug: string;
  tags: string[];
  title: string;
  attributes: any; // Record<string, string[]>;
  categoryId: string | null;
  brandId: string | null;
  brand?: { name: string } | null;
  isActive: boolean;
  discount?: number;
  discountEndsAt?: Date | null;
}

export interface CartProduct {
  id: string;
  slug: string;
  title: string;
  price: number;
  quantity: number;
  inStock: number;
  variantOptions?: Record<string, string>;
  image: string;
  discount?: number;
  originalPrice?: number;
}


export interface ProductImage {
  id: number;
  url: string;
  productId: string;
}
