import { CouponTargetType } from "@prisma/client";

import prisma from "@/lib/prisma";
import type {
  AppliedCouponSummary,
  CheckoutPricingLine,
  CheckoutPricingSummary,
} from "@/interfaces";

type OrderInputLine = {
  productId: string;
  quantity: number;
  variantOptions: Record<string, string>;
};

type PricingDb = Pick<typeof prisma, "product" | "coupon" | "couponUsage">;

type ProductSnapshot = {
  id: string;
  title: string;
  price: number;
  discount: number;
  discountEndsAt: Date | null;
  categoryId: string | null;
  brandId: string | null;
};

type CouponSnapshot = {
  id: string;
  code: string;
  discountPercentage: number;
  targetType: CouponTargetType;
  expiresAt: Date;
  maxUsesPerUser: number;
  isActive: boolean;
  categoryId: string | null;
  brandId: string | null;
  productId: string | null;
  isWelcome: boolean;
};

export type CheckoutPricingResult =
  | {
      ok: true;
      summary: CheckoutPricingSummary;
      appliedCouponRecord: CouponSnapshot | null;
    }
  | {
      ok: false;
      message: string;
      summary: CheckoutPricingSummary;
      appliedCouponRecord: null;
    };

const TAX_RATE = 0.15;

const roundCurrency = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export const isProductDiscountActive = (
  product: Pick<ProductSnapshot, "discount" | "discountEndsAt">,
  now = new Date(),
) =>
  Boolean(
    product.discount > 0 &&
    product.discountEndsAt &&
    new Date(product.discountEndsAt) > now,
  );

const getDiscountedUnitPrice = (product: ProductSnapshot, now: Date) => {
  if (!isProductDiscountActive(product, now)) {
    return roundCurrency(product.price);
  }

  return roundCurrency(
    product.price - product.price * (product.discount / 100),
  );
};

const buildScopeLabel = (
  coupon: CouponSnapshot,
  productsMap: Map<string, ProductSnapshot>,
) => {
  switch (coupon.targetType) {
    case CouponTargetType.ALL:
      return "Toda la tienda";
    case CouponTargetType.CATEGORY:
      return "Categoría específica";
    case CouponTargetType.BRAND:
      return "Marca específica";
    case CouponTargetType.CATEGORY_AND_BRAND:
      return "Categoría + marca";
    case CouponTargetType.PRODUCT:
      return (
        productsMap.get(coupon.productId ?? "")?.title ?? "Producto específico"
      );
    default:
      return "Cupón";
  }
};

const matchesCouponScope = (
  coupon: CouponSnapshot,
  product: ProductSnapshot,
) => {
  switch (coupon.targetType) {
    case CouponTargetType.ALL:
      return true;
    case CouponTargetType.CATEGORY:
      return product.categoryId === coupon.categoryId;
    case CouponTargetType.BRAND:
      return product.brandId === coupon.brandId;
    case CouponTargetType.CATEGORY_AND_BRAND:
      return (
        product.categoryId === coupon.categoryId &&
        product.brandId === coupon.brandId
      );
    case CouponTargetType.PRODUCT:
      return product.id === coupon.productId;
    default:
      return false;
  }
};

const buildBaseSummary = (
  lines: CheckoutPricingLine[],
  productDiscountSavings: number = 0,
): CheckoutPricingSummary => {
  const itemsInOrder = lines.reduce((total, line) => total + line.quantity, 0);
  const subTotal = roundCurrency(
    lines.reduce((total, line) => total + line.lineSubtotal, 0),
  );
  const tax = roundCurrency(subTotal * TAX_RATE);

  return {
    itemsInOrder,
    subTotal,
    couponEligibleSubtotal: 0,
    couponDiscountAmount: 0,
    discountedSubtotal: subTotal,
    tax,
    total: roundCurrency(subTotal + tax),
    appliedCoupon: null,
    lines,
    productDiscountSavings: roundCurrency(productDiscountSavings),
  };
};

export const resolveCheckoutPricing = async (
  {
    userId,
    items,
    couponCode,
  }: {
    userId: string;
    items: OrderInputLine[];
    couponCode?: string | null;
  },
  db: PricingDb = prisma,
): Promise<CheckoutPricingResult> => {
  const productIds = Array.from(new Set(items.map((item) => item.productId)));
  const products = await db.product.findMany({
    where: {
      id: {
        in: productIds,
      },
    },
    select: {
      id: true,
      title: true,
      price: true,
      discount: true,
      discountEndsAt: true,
      categoryId: true,
      brandId: true,
    },
  });

  const productsMap = new Map(products.map((product) => [product.id, product]));

  if (products.length !== productIds.length) {
    const emptySummary = buildBaseSummary([], 0);
    return {
      ok: false,
      message: "Uno o más productos ya no están disponibles",
      summary: emptySummary,
      appliedCouponRecord: null,
    };
  }

  const now = new Date();
  let totalProductSavings = 0;

  const lines: CheckoutPricingLine[] = items.map((item) => {
    const product = productsMap.get(item.productId);

    if (!product) {
      throw new Error("PRODUCT_NOT_FOUND");
    }

    const unitPrice = getDiscountedUnitPrice(product, now);
    const hasProductDiscount = isProductDiscountActive(product, now);

    if (hasProductDiscount) {
      const savingsPerUnit = product.price - unitPrice;
      totalProductSavings += savingsPerUnit * item.quantity;
    }

    return {
      productId: item.productId,
      quantity: item.quantity,
      unitPrice,
      lineSubtotal: roundCurrency(unitPrice * item.quantity),
      hasProductDiscount,
      eligibleForCoupon: false,
    };
  });

  const baseSummary = buildBaseSummary(lines, totalProductSavings);
  const normalizedCode = couponCode?.trim().toUpperCase();

  if (!normalizedCode) {
    return {
      ok: true,
      summary: baseSummary,
      appliedCouponRecord: null,
    };
  }

  const coupon = await db.coupon.findUnique({
    where: { code: normalizedCode },
    select: {
      id: true,
      code: true,
      discountPercentage: true,
      targetType: true,
      expiresAt: true,
      maxUsesPerUser: true,
      isActive: true,
      categoryId: true,
      brandId: true,
      productId: true,
      isWelcome: true,
    },
  });

  if (!coupon || !coupon.isActive) {
    return {
      ok: false,
      message: "Ese cupón no existe o está desactivado",
      summary: baseSummary,
      appliedCouponRecord: null,
    };
  }

  if (coupon.expiresAt <= now) {
    return {
      ok: false,
      message: "Ese cupón ya venció",
      summary: baseSummary,
      appliedCouponRecord: null,
    };
  }

  const usageCount = await db.couponUsage.count({
    where: {
      couponId: coupon.id,
      userId,
    },
  });

  if (usageCount >= coupon.maxUsesPerUser) {
    return {
      ok: false,
      message: "Ya alcanzaste el límite de usos permitido para este cupón",
      summary: baseSummary,
      appliedCouponRecord: null,
    };
  }

  const enrichedLines = lines.map((line) => {
    const product = productsMap.get(line.productId)!;
    const eligibleForCoupon =
      (coupon.isWelcome || !line.hasProductDiscount) && matchesCouponScope(coupon, product);

    return {
      ...line,
      eligibleForCoupon,
    };
  });

  const couponEligibleSubtotal = roundCurrency(
    enrichedLines.reduce(
      (total, line) => total + (line.eligibleForCoupon ? line.lineSubtotal : 0),
      0,
    ),
  );

  if (couponEligibleSubtotal <= 0) {
    return {
      ok: false,
      message: "El cupón no aplica a los productos actuales del carrito.",
      summary: {
        ...baseSummary,
        lines: enrichedLines,
      },
      appliedCouponRecord: null,
    };
  }

  const couponDiscountAmount = roundCurrency(
    couponEligibleSubtotal * (coupon.discountPercentage / 100),
  );
  const discountedSubtotal = roundCurrency(
    baseSummary.subTotal - couponDiscountAmount,
  );
  const tax = roundCurrency(discountedSubtotal * TAX_RATE);
  const appliedCoupon: AppliedCouponSummary = {
    id: coupon.id,
    code: coupon.code,
    discountPercentage: coupon.discountPercentage,
    targetType: coupon.targetType,
    scopeLabel: buildScopeLabel(coupon, productsMap),
    discountAmount: couponDiscountAmount,
    eligibleSubtotal: couponEligibleSubtotal,
    eligibleUnits: enrichedLines.reduce(
      (total, line) => total + (line.eligibleForCoupon ? line.quantity : 0),
      0,
    ),
  };

  return {
    ok: true,
    summary: {
      itemsInOrder: baseSummary.itemsInOrder,
      subTotal: baseSummary.subTotal,
      couponEligibleSubtotal,
      couponDiscountAmount,
      discountedSubtotal,
      tax,
      total: roundCurrency(discountedSubtotal + tax),
      appliedCoupon,
      lines: enrichedLines,
      productDiscountSavings: baseSummary.productDiscountSavings,
    },
    appliedCouponRecord: coupon,
  };
};
