import type { AdminCouponItem } from "@/interfaces";

type CouponRecord = {
  id: string;
  code: string;
  discountPercentage: number;
  targetType: AdminCouponItem["targetType"];
  expiresAt: Date;
  maxUsesPerUser: number;
  isActive: boolean;
  isWelcome: boolean;
  category?: { id: string; name: string } | null;
  brand?: { id: string; name: string } | null;
  product?: { id: string; title: string } | null;
  _count: { usages: number };
};

export const mapAdminCoupon = (coupon: CouponRecord): AdminCouponItem => ({
  id: coupon.id,
  code: coupon.code,
  discountPercentage: coupon.discountPercentage,
  targetType: coupon.targetType,
  expiresAt: coupon.expiresAt,
  maxUsesPerUser: coupon.maxUsesPerUser,
  isActive: coupon.isActive,
  isWelcome: coupon.isWelcome,
  usageCount: coupon._count.usages,
  category: coupon.category
    ? { id: coupon.category.id, name: coupon.category.name }
    : null,
  brand: coupon.brand ? { id: coupon.brand.id, name: coupon.brand.name } : null,
  product: coupon.product
    ? { id: coupon.product.id, name: coupon.product.title }
    : null,
});
