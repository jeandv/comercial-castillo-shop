import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

import type { CartProduct, Product } from '@/interfaces';
import { useCartStore } from '@/store';
import { useUserAddressQuery } from './useUserAddressQuery';

// ─── Types ────────────────────────────────────────────────────────────────────

interface UseBuyNowParams {
  product: Product;
  quantity: number;
  finalPrice: number;
  selectedOptions: Record<string, string>;
  areAllOptionsSelected: () => boolean;
}

interface UseBuyNowReturn {
  /** True while the address check is in progress (async). Use for loading UI. */
  isBuyingNow: boolean;
  /**
   * True after the first buy-now attempt.
   * Use it to trigger validation error messages independently from add-to-cart.
   */
  postedBuyNow: boolean;
  buyNow: () => Promise<void>;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

/**
 * useBuyNow
 *
 * Handles the "Buy Now" flow independently from the regular add-to-cart flow:
 *  1. Validates that all product options are selected.
 *  2. Adds the product to the cart (as required by the business rule).
 *  3. Checks whether the authenticated user already has a saved address in DB.
 *  4. Redirects to /checkout (address found) or /checkout/address (no address).
 *
 * If the user is not authenticated, the redirect to /checkout/address
 * will be intercepted by the middleware, which redirects them to /auth/login.
 */
export const useBuyNow = ({
  product,
  quantity,
  finalPrice,
  selectedOptions,
  areAllOptionsSelected,
}: UseBuyNowParams): UseBuyNowReturn => {
  const router = useRouter();
  const { data: session } = useSession();
  const addressQuery = useUserAddressQuery(session?.user?.id);
  const addProductToCart = useCartStore((state) => state.addProductTocart);

  const [isBuyingNow, setIsBuyingNow] = useState<boolean>(false);
  const [postedBuyNow, setPostedBuyNow] = useState<boolean>(false);

  const buyNow = async (): Promise<void> => {
    // Mark as "posted" to enable validation feedback on the UI
    setPostedBuyNow(true);

    // Guard: all variant options must be selected before proceeding
    if (!areAllOptionsSelected()) return;

    // Build the cart product shape
    const cartProduct: CartProduct = {
      id: product.id,
      slug: product.slug,
      title: product.title,
      price: finalPrice,
      quantity,
      inStock: product.inStock,
      variantOptions: selectedOptions,
      image: product.images[0],
    };

    // Business rule: always add to cart even on "buy now"
    addProductToCart(cartProduct);

    // Begin async address check — show loading state on the button
    setIsBuyingNow(true);

    try {
      /**
       * Determine the checkout destination:
       *  - Authenticated + address in DB → /checkout  (skip address form)
       *  - Authenticated + no address    → /checkout/address
       *  - Not authenticated             → /checkout/address
       *    (middleware will redirect to /auth/login automatically)
       */
      let destination = '/checkout/address';

      if (session?.user?.id) {
        const savedAddress =
          addressQuery.data !== undefined
            ? addressQuery.data
            : (await addressQuery.refetch()).data;

        if (savedAddress) {
          destination = '/checkout';
        }
      }

      router.push(destination);
    } finally {
      // Always clean up loading state (navigation may take a moment)
      setIsBuyingNow(false);
    }
  };

  return { isBuyingNow, postedBuyNow, buyNow };
};
