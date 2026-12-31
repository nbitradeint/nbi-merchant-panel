import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { ENDPOINTS } from "@/config/endpoints";
import {
  deleteMerchantRequest,
  getMerchantRequests,
  updateMerchantRequestStatus,
} from "./api";
import {
  assignMerchantCategories,
  assignMerchantSubCategories,
  getMerchantCategories,
  getMerchantSubCategories,
  changeMerchantCategoryOrder,
  changeMerchantSubCategoryOrder,
  toggleMerchantCategoryActive,
  toggleMerchantSubCategoryActive,
  type ChangeOrderPayload,
  type IMerchantCategory,
  type IMerchantSubCategory,
  type SubCategoryChangeOrderPayload,
} from "./merchant-catalog";
import type {
  IMerchant,
  IRequestedMerchant,
  MerchantRequestStatus,
  SellerType,
} from "./types";

export interface MerchantsState {
  items: IMerchant[];
  allMerchants: IMerchant[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  search: string;
  sellerType: SellerType | "ALL";
  loading: boolean;
  allLoading: boolean;
  error: string | null;

  // Per-merchant assigned categories & sub-categories
  catalogMerchantId: string;
  merchantCategories: IMerchantCategory[];
  merchantSubCategories: IMerchantSubCategory[];
  catsLoading: boolean;
  subsLoading: boolean;

  // Requested merchants
  requests: IRequestedMerchant[];
  requestsPage: number;
  requestsLimit: number;
  requestsTotal: number;
  requestsTotalPages: number;
  requestsStatus: MerchantRequestStatus | "";
  requestsSearch: string;
  requestsLoading: boolean;
  requestsError: string | null;
}

const initialState: MerchantsState = {
  items: [],
  allMerchants: [],
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
  search: "",
  sellerType: "ALL",
  loading: false,
  allLoading: false,
  error: null,

  catalogMerchantId: "",
  merchantCategories: [],
  merchantSubCategories: [],
  catsLoading: false,
  subsLoading: false,

  requests: [],
  requestsPage: 1,
  requestsLimit: 15,
  requestsTotal: 0,
  requestsTotalPages: 1,
  requestsStatus: "Pending",
  requestsSearch: "",
  requestsLoading: false,
  requestsError: null,
};

export const fetchMerchantsPage = createAsyncThunk(
  "merchants/fetchPage",
  async (
    params: { page?: number; limit?: number; search?: string; sellerType?: SellerType | "ALL" } | undefined,
    { getState, rejectWithValue }
  ) => {
    try {
      const state = (getState() as { merchants: MerchantsState }).merchants;
      const page = params?.page ?? state.page;
      const limit = params?.limit ?? state.limit;
      const search = (params?.search ?? state.search).trim();
      const sellerType = params?.sellerType ?? state.sellerType;

      const qs = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      if (search) qs.set("search", search);
      if (sellerType && sellerType !== "ALL") qs.set("seller_type", sellerType);

      const res = await fetch(`${ENDPOINTS.MERCHANTS.LIST}?${qs.toString()}`, {
        method: "GET",
        headers: { Accept: "application/json" },
        credentials: "include",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        return rejectWithValue(json?.message || "Failed to fetch merchants");
      }

      let rawList: IMerchant[] = Array.isArray(json?.data) ? json.data : [];
      let total = typeof json?.total === "number" ? json.total : rawList.length;

      if (rawList.length > limit) {
        if (search) {
          const q = search.toLowerCase();
          rawList = rawList.filter((m) =>
            [m.shop_name, m.shop_owner, m.contact_no, m.email ?? "", m.district ?? ""].some((v) =>
              v.toLowerCase().includes(q)
            )
          );
        }
        if (sellerType && sellerType !== "ALL") {
          rawList = rawList.filter((m) => m.seller_type === sellerType);
        }
        total = rawList.length;
        const start = (page - 1) * limit;
        rawList = rawList.slice(start, start + limit);
      }

      const totalPages = Math.max(1, Math.ceil(total / limit));
      return { items: rawList, total, totalPages, page, limit };
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Failed to fetch merchants");
    }
  }
);

export const fetchAllMerchants = createAsyncThunk(
  "merchants/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const res = await fetch(`${ENDPOINTS.MERCHANTS.LIST}?page=1&limit=500`, {
        method: "GET",
        headers: { Accept: "application/json" },
        credentials: "include",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        return rejectWithValue(json?.message || "Failed to fetch all merchants");
      }
      return (Array.isArray(json?.data) ? json.data : []) as IMerchant[];
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Failed to fetch all merchants");
    }
  }
);

export const fetchMerchantCatalogData = createAsyncThunk(
  "merchants/fetchCatalogData",
  async (merchantId: string) => {
    const [categories, subCategories] = await Promise.all([
      getMerchantCategories(merchantId),
      getMerchantSubCategories(merchantId),
    ]);
    return { merchantId, categories, subCategories };
  }
);

export const fetchMerchantCatsThunk = createAsyncThunk(
  "merchants/fetchMerchantCats",
  async (merchantId: string) => {
    const categories = await getMerchantCategories(merchantId);
    return { merchantId, categories };
  }
);

export const fetchMerchantSubsThunk = createAsyncThunk(
  "merchants/fetchMerchantSubs",
  async (merchantId: string) => {
    const subCategories = await getMerchantSubCategories(merchantId);
    return { merchantId, subCategories };
  }
);

export const assignMerchantCatThunk = createAsyncThunk(
  "merchants/assignCategory",
  async (
    payload: { merchant_id: string; category_ids: string[] },
    { dispatch, rejectWithValue }
  ) => {
    try {
      await assignMerchantCategories(payload);
      await dispatch(fetchMerchantCatsThunk(payload.merchant_id));
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Failed to add category");
    }
  }
);

export const assignMerchantSubCatThunk = createAsyncThunk(
  "merchants/assignSubCategory",
  async (
    payload: { merchant_id: string; product_category: string; sub_category_ids: string[] },
    { dispatch, rejectWithValue }
  ) => {
    try {
      await assignMerchantSubCategories(payload);
      await dispatch(fetchMerchantSubsThunk(payload.merchant_id));
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Failed to add sub-category");
    }
  }
);

// Requested Merchants thunks
export const fetchMerchantRequestsPage = createAsyncThunk(
  "merchants/fetchRequestsPage",
  async (
    params:
      | { page?: number; limit?: number; search?: string; status?: MerchantRequestStatus | "" }
      | undefined,
    { getState, rejectWithValue }
  ) => {
    try {
      const state = (getState() as { merchants: MerchantsState }).merchants;
      const page = params?.page ?? state.requestsPage;
      const limit = params?.limit ?? state.requestsLimit;
      const search = (params?.search ?? state.requestsSearch).trim();
      const status = params?.status ?? state.requestsStatus;

      const res = await getMerchantRequests({
        page,
        limit,
        search: search || undefined,
        status: status || undefined,
      });

      let list = res.data;
      let total = res.meta?.total ?? list.length;

      // Fallback if backend returns unpaginated array
      if (!res.meta && list.length > limit) {
        if (status) {
          list = list.filter((r) => r.status === status);
        }
        if (search) {
          const q = search.toLowerCase();
          list = list.filter((r) =>
            [r.shop_name, r.shop_owner, r.contact_no, r.email ?? "", r.district ?? ""].some((v) =>
              v.toLowerCase().includes(q)
            )
          );
        }
        total = list.length;
        const start = (page - 1) * limit;
        list = list.slice(start, start + limit);
      }

      const totalPages = res.meta?.totalPages ?? Math.max(1, Math.ceil(total / limit));

      return {
        data: list,
        page: res.meta?.page ?? Math.min(page, totalPages),
        limit: res.meta?.limit ?? limit,
        total,
        totalPages,
      };
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "Failed to fetch merchant requests"
      );
    }
  }
);

export const updateMerchantRequestStatusThunk = createAsyncThunk(
  "merchants/updateRequestStatus",
  async (
    { id, status }: { id: string; status: MerchantRequestStatus },
    { dispatch, rejectWithValue }
  ) => {
    try {
      const res = await updateMerchantRequestStatus(id, status);
      await dispatch(fetchMerchantRequestsPage(undefined));
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "Failed to update request status"
      );
    }
  }
);

export const deleteMerchantRequestThunk = createAsyncThunk(
  "merchants/deleteRequest",
  async (id: string, { dispatch, rejectWithValue }) => {
    try {
      await deleteMerchantRequest(id);
      await dispatch(fetchMerchantRequestsPage(undefined));
      return id;
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "Failed to delete merchant request"
      );
    }
  }
);



export const swapMerchantCategoryOrderThunk = createAsyncThunk(
  "merchants/swapCategoryOrder",
  async (payload: ChangeOrderPayload, { dispatch, rejectWithValue }) => {
    try {
      await changeMerchantCategoryOrder(payload);
      await dispatch(fetchMerchantCatsThunk(payload.merchant_id));
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "Failed to change category position"
      );
    }
  }
);

export const swapMerchantSubCategoryOrderThunk = createAsyncThunk(
  "merchants/swapSubCategoryOrder",
  async (payload: SubCategoryChangeOrderPayload, { dispatch, rejectWithValue }) => {
    try {
      await changeMerchantSubCategoryOrder(payload);
      await dispatch(fetchMerchantSubsThunk(payload.merchant_id));
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "Failed to change sub-category position"
      );
    }
  }
);

export const toggleMerchantCategoryActiveThunk = createAsyncThunk(
  "merchants/toggleCategoryActive",
  async (
    payload: {
      merchant_id: string;
      id: string;
      product_category: string;
      nextActive: boolean;
    },
    { rejectWithValue }
  ) => {
    try {
      await toggleMerchantCategoryActive(payload.merchant_id, payload.id, payload.nextActive);
      return payload;
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "Failed to update category status"
      );
    }
  }
);

export const toggleMerchantSubCategoryActiveThunk = createAsyncThunk(
  "merchants/toggleSubCategoryActive",
  async (
    payload: {
      merchant_id: string;
      id: string;
      product_category: string;
      product_subcategory: string;
      nextActive: boolean;
    },
    { rejectWithValue }
  ) => {
    try {
      await toggleMerchantSubCategoryActive(
        payload.merchant_id,
        payload.id,
        payload.nextActive
      );
      return payload;
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "Failed to update sub-category status"
      );
    }
  }
);

const merchantsSlice = createSlice({
  name: "merchants",
  initialState,
  reducers: {
    setMerchantPage(state, action: PayloadAction<number>) {
      state.page = Math.max(1, action.payload);
    },
    setMerchantLimit(state, action: PayloadAction<number>) {
      state.limit = action.payload;
      state.page = 1;
    },
    setMerchantSearch(state, action: PayloadAction<string>) {
      state.search = action.payload;
      state.page = 1;
    },
    setMerchantSellerType(state, action: PayloadAction<SellerType | "ALL">) {
      state.sellerType = action.payload;
      state.page = 1;
    },
    upsertMerchantInState(state, action: PayloadAction<IMerchant>) {
      const updated = action.payload;
      if (!updated._id) return;
      state.items = state.items.map((m) => (m._id === updated._id ? { ...m, ...updated } : m));
      state.allMerchants = state.allMerchants.map((m) =>
        m._id === updated._id ? { ...m, ...updated } : m
      );
    },
    setRequestsPage(state, action: PayloadAction<number>) {
      state.requestsPage = Math.max(1, action.payload);
    },
    setRequestsStatus(state, action: PayloadAction<MerchantRequestStatus | "">) {
      state.requestsStatus = action.payload;
      state.requestsPage = 1;
    },
    setRequestsSearch(state, action: PayloadAction<string>) {
      state.requestsSearch = action.payload;
      state.requestsPage = 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMerchantsPage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMerchantsPage.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.total = action.payload.total;
        state.totalPages = action.payload.totalPages;
        state.page = action.payload.page;
        state.limit = action.payload.limit;
      })
      .addCase(fetchMerchantsPage.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to load merchants";
      })
      .addCase(fetchAllMerchants.pending, (state) => {
        state.allLoading = true;
      })
      .addCase(fetchAllMerchants.fulfilled, (state, action) => {
        state.allLoading = false;
        state.allMerchants = action.payload;
      })
      .addCase(fetchAllMerchants.rejected, (state) => {
        state.allLoading = false;
      })
      .addCase(fetchMerchantCatalogData.pending, (state, action) => {
        if (state.catalogMerchantId !== action.meta.arg) {
          state.catalogMerchantId = action.meta.arg;
          state.merchantCategories = [];
          state.merchantSubCategories = [];
        }
        state.catsLoading = true;
        state.subsLoading = true;
      })
      .addCase(fetchMerchantCatalogData.fulfilled, (state, action) => {
        state.catalogMerchantId = action.payload.merchantId;
        state.merchantCategories = action.payload.categories;
        state.merchantSubCategories = action.payload.subCategories;
        state.catsLoading = false;
        state.subsLoading = false;
      })
      .addCase(fetchMerchantCatalogData.rejected, (state) => {
        state.catsLoading = false;
        state.subsLoading = false;
      })
      .addCase(fetchMerchantCatsThunk.pending, (state) => {
        state.catsLoading = true;
      })
      .addCase(fetchMerchantCatsThunk.fulfilled, (state, action) => {
        state.catalogMerchantId = action.payload.merchantId;
        state.merchantCategories = action.payload.categories;
        state.catsLoading = false;
      })
      .addCase(fetchMerchantCatsThunk.rejected, (state) => {
        state.catsLoading = false;
      })
      .addCase(fetchMerchantSubsThunk.pending, (state) => {
        state.subsLoading = true;
      })
      .addCase(fetchMerchantSubsThunk.fulfilled, (state, action) => {
        state.catalogMerchantId = action.payload.merchantId;
        state.merchantSubCategories = action.payload.subCategories;
        state.subsLoading = false;
      })
      .addCase(fetchMerchantSubsThunk.rejected, (state) => {
        state.subsLoading = false;
      })
      .addCase(fetchMerchantRequestsPage.pending, (state) => {
        state.requestsLoading = true;
        state.requestsError = null;
      })
      .addCase(fetchMerchantRequestsPage.fulfilled, (state, action) => {
        state.requestsLoading = false;
        state.requests = action.payload.data;
        state.requestsPage = action.payload.page;
        state.requestsLimit = action.payload.limit;
        state.requestsTotal = action.payload.total;
        state.requestsTotalPages = action.payload.totalPages;
      })
      .addCase(fetchMerchantRequestsPage.rejected, (state, action) => {
        state.requestsLoading = false;
        state.requestsError = (action.payload as string) || "Could not load merchant requests.";
      })
      .addCase(toggleMerchantCategoryActiveThunk.pending, (state, action) => {
        const { product_category, nextActive } = action.meta.arg;
        state.merchantCategories = state.merchantCategories.map((c) =>
          c.category_id === product_category ? { ...c, is_active: nextActive } : c
        );
      })
      .addCase(toggleMerchantCategoryActiveThunk.rejected, (state, action) => {
        const { product_category, nextActive } = action.meta.arg;
        state.merchantCategories = state.merchantCategories.map((c) =>
          c.category_id === product_category ? { ...c, is_active: !nextActive } : c
        );
      })
      .addCase(toggleMerchantSubCategoryActiveThunk.pending, (state, action) => {
        const { product_category, product_subcategory, nextActive } = action.meta.arg;
        state.merchantSubCategories = state.merchantSubCategories.map((s) =>
          s.sub_category_id === product_subcategory &&
          (!s.category_id || s.category_id === product_category)
            ? { ...s, is_active: nextActive }
            : s
        );
      })
      .addCase(toggleMerchantSubCategoryActiveThunk.rejected, (state, action) => {
        const { product_category, product_subcategory, nextActive } = action.meta.arg;
        state.merchantSubCategories = state.merchantSubCategories.map((s) =>
          s.sub_category_id === product_subcategory &&
          (!s.category_id || s.category_id === product_category)
            ? { ...s, is_active: !nextActive }
            : s
        );
      });
  },
});

export const {
  setMerchantPage,
  setMerchantLimit,
  setMerchantSearch,
  setMerchantSellerType,
  upsertMerchantInState,
  setRequestsPage,
  setRequestsStatus,
  setRequestsSearch,
} = merchantsSlice.actions;

export default merchantsSlice.reducer;