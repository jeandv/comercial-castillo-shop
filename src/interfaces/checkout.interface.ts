import type { AppliedCouponSummary } from "./coupon.interface";

export interface CheckoutPricingLine {
  productId: string;
  quantity: number;
  unitPrice: number;
  lineSubtotal: number;
  hasProductDiscount: boolean;
  eligibleForCoupon: boolean;
}

export interface CheckoutPricingSummary {
  itemsInOrder: number;
  subTotal: number;
  couponEligibleSubtotal: number;
  couponDiscountAmount: number;
  discountedSubtotal: number;
  tax: number;
  total: number;
  appliedCoupon: AppliedCouponSummary | null;
  lines: CheckoutPricingLine[];
  productDiscountSavings: number;
}
