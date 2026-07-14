export type CouponTargetTypeValue =
  | "ALL"
  | "CATEGORY"
  | "BRAND"
  | "CATEGORY_AND_BRAND"
  | "PRODUCT";

export interface CouponScopeReference {
  id: string;
  name: string;
}

export interface AdminCouponItem {
  id: string;
  code: string;
  discountPercentage: number;
  targetType: CouponTargetTypeValue;
  expiresAt: Date;
  maxUsesPerUser: number;
  isActive: boolean;
  isWelcome: boolean;
  usageCount: number;
  category?: CouponScopeReference | null;
  brand?: CouponScopeReference | null;
  product?: CouponScopeReference | null;
}

export interface AppliedCouponSummary {
  id: string;
  code: string;
  discountPercentage: number;
  targetType: CouponTargetTypeValue;
  scopeLabel: string;
  discountAmount: number;
  eligibleSubtotal: number;
  eligibleUnits: number;
}
