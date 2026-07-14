export const queryKeys = {
  categories: {
    all: ["categories"] as const,
    list: ["categories", "list"] as const,
  },
  products: {
    all: ["products"] as const,
    recommendations: ["products", "recommendations"] as const,
    bySlugs: (slugs: string[]) => ["products", "by-slugs", slugs] as const,
  },
  countries: {
    list: ["countries", "list"] as const,
  },
  coupons: {
    byCode: (code: string) => ["coupons", "by-code", code] as const,
  },
  user: {
    address: (userId: string) => ["user", userId, "address"] as const,
  },
  exchangeRate: {
    state: ["exchange-rate", "state"] as const,
    settings: ["exchange-rate", "settings"] as const,
  },
  search: {
    all: ["search"] as const,
    suggestions: (query: string) => ["search", "suggestions", query] as const,
    staticContent: ["search", "static-content"] as const,
  },
  notifications: {
    list: ["notifications", "list"] as const,
    wishlistAlertGeneration: ["notifications", "wishlist-alert-generation"] as const,
  },
  wishlist: {
    all: ["wishlist"] as const,
    list: ["wishlist", "list"] as const,
    item: (productId: string) => ["wishlist", "item", productId] as const,
  },
  admin: {
    footer: {
      data: ["admin", "footer", "data"] as const,
    },
    products: {
      all: ["admin", "products"] as const,
      list: ["admin", "products", "list"] as const,
      paginatedList: (params: {
        page: number;
        query?: string;
        categoryId?: string;
        sort?: string;
      }) => ["admin", "products", "list", params] as const,
      detail: (slugOrId: string) => ["admin", "products", "detail", slugOrId] as const,
      bulkDiscounts: ["admin", "products", "bulk-discounts"] as const,
    },
    categories: {
      all: ["admin", "categories"] as const,
      list: ["admin", "categories", "list"] as const,
      paginatedList: (params: { page: number }) =>
        ["admin", "categories", "list", params] as const,
    },
    coupons: {
      all: ["admin", "coupons"] as const,
      list: ["admin", "coupons", "list"] as const,
      byProduct: (productId: string) =>
        ["admin", "coupons", "product", productId] as const,
    },
  },
};
