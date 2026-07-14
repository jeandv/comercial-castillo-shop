"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import { getFooterAdminData } from "@/actions";
import { queryKeys } from "@/lib/query/query-keys";
import type { FooterSettingsFormData } from "@/lib/schemas/footer.schema";

export type AdminFooterSectionKey =
  | "SHOP"
  | "CATEGORIES"
  | "BRANDS"
  | "HELP"
  | "LEGAL"
  | "CONTACT";
export type AdminFooterLinkType =
  | "INTERNAL"
  | "EXTERNAL"
  | "CATEGORY"
  | "BRAND"
  | "LEGAL_PAGE";
export type AdminFooterSocialPlatform =
  | "INSTAGRAM"
  | "FACEBOOK"
  | "TIKTOK"
  | "X"
  | "YOUTUBE"
  | "WHATSAPP"
  | "TELEGRAM"
  | "EMAIL"
  | "LINKEDIN";

export type AdminFooterLink = {
  id: string;
  sectionId: string;
  label: string;
  href: string;
  type: AdminFooterLinkType;
  referenceId: string | null;
  order: number;
  isActive: boolean;
  opensInNewTab: boolean;
};

export type AdminFooterSection = {
  id: string;
  key: AdminFooterSectionKey;
  title: string;
  order: number;
  isActive: boolean;
  links: AdminFooterLink[];
};

export type AdminFooterSocialLink = {
  id: string;
  platform: AdminFooterSocialPlatform;
  label: string;
  href: string;
  iconUrl?: string | null;
  cloudinaryPublicId?: string | null;
  order: number;
  isActive: boolean;
  opensInNewTab: boolean;
};

export type AdminFooterOptionItem = { id: string; name: string; isActive?: boolean };
export type AdminFooterLegalItem = { slug: string; title: string; isPublished?: boolean };

export interface AdminFooterQueryData {
  settings: FooterSettingsFormData;
  sections: AdminFooterSection[];
  socialLinks: AdminFooterSocialLink[];
  categories: AdminFooterOptionItem[];
  brands: AdminFooterOptionItem[];
  legalPages: AdminFooterLegalItem[];
  socialPlatformLabels: Record<AdminFooterSocialPlatform, string>;
}

export const useAdminFooterQuery = (initialData: AdminFooterQueryData) =>
  useQuery({
    queryKey: queryKeys.admin.footer.data,
    queryFn: async () => getFooterAdminData() as Promise<AdminFooterQueryData>,
    initialData,
    staleTime: 30_000,
  });

export const useInvalidateAdminFooter = () => {
  const queryClient = useQueryClient();

  return () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.footer.data });
};
