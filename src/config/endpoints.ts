export const ENDPOINTS = {
  AUTH: {
    LOGIN: "/api/v1/user/auth/merchant-login",
    LOGOUT: "/api/v1/user/logout",
    ME: "/api/v1/user/me",
  },
  ADMIN_USERS: {
    LIST: "/api/v1/admin/users",
    CREATE: "/api/v1/admin/users",
    UPDATE: (id: string) => `/api/v1/admin/users/${id}`,
  },
  MERCHANTS: {
    LIST: "/api/v1/merchants",
    CREATE: "/api/v1/merchants",
    UPDATE: (id: string) => `/api/v1/merchants/${id}`,
  },
  MERCHANT_REQUESTS: {
    LIST: "/api/v1/merchant-request",
    DETAIL: (id: string) => `/api/v1/merchant-request/${encodeURIComponent(id)}`,
    UPDATE: (id: string) => `/api/v1/merchant-request/${encodeURIComponent(id)}/status`,
    DELETE: (id: string) => `/api/v1/merchant-request/${encodeURIComponent(id)}`,
  },
  UPLOAD: {
    SINGLE_USER_IMAGE: "/api/v1/upload/user-image",  // Profile picture
    SINGLE_IMAGE: "/api/v1/upload/single",           // Single banner/logo
    MULTIPLE_IMAGE: "/api/v1/upload/multiple",       // Product gallery
  },
  CATALOG: {
    TYPES: "/api/v1/types",
    CATEGORIES: "/api/v1/categories",
    SUB_CATEGORIES: "/api/v1/subcategories",
  },
  MERCHANT_CATALOG: {
    CATEGORIES: (merchantId: string) =>
      `/api/v1/categories-by-merchant?merchant_id=${encodeURIComponent(merchantId)}`,
    ASSIGN_CATEGORIES: `/api/v1/categories-by-merchant`,
    CATEGORY_STATUS: (id: string) =>
      `/api/v1/categories-by-merchant/${encodeURIComponent(id)}/status`,
    CHANGE_CATEGORY_ORDER: `/api/v1/categories-by-merchant/change-order`,
    SUB_CATEGORIES: (merchantId: string, categoryId?: string) => {
      const params = new URLSearchParams({ merchant_id: merchantId });
      if (categoryId) params.set("product_category", categoryId);
      return `/api/v1/subcategories-by-merchant?${params.toString()}`;
    },
    ASSIGN_SUB_CATEGORIES: `/api/v1/subcategories-by-merchant`,
    SUB_CATEGORY_STATUS: (id: string) =>
      `/api/v1/subcategories-by-merchant/${encodeURIComponent(id)}/status`,
    CHANGE_SUB_CATEGORY_ORDER: `/api/v1/subcategories-by-merchant/change-order`,
  },
  PRODUCTS: {
    LIST: "/api/v1/products",
    CREATE: "/api/v1/products",
    UPDATE: (id: string) => `/api/v1/products/${id}`,
    STATUS: (id: string) => `/api/v1/products/status/${id}`,
    SUGGESTIONS: "/api/v1/products/suggestions",
    SEARCH: "/api/v1/products/search",
  },
} as const;