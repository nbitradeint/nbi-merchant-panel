// import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
// import {
//   createProduct,
//   updateProduct,
//   updateProductStatus,
//   type ProductStatusFlags,
// } from "./api";
// import type { IProduct, ProductSubmitPayload } from "./types";

// export interface ProductsState {
//   items: IProduct[];
//   page: number;
//   limit: number;
//   total: number;
//   totalPages: number;
//   search: string;
//   lastQueryKey: string;
//   loading: boolean;
//   error: string | null;
// }

// const initialState: ProductsState = {
//   items: [],
//   page: 1,
//   limit: 10,
//   total: 0,
//   totalPages: 1,
//   search: "",
//   lastQueryKey: "",
//   loading: false,
//   error: null,
// };

// // export const fetchProductsPage = createAsyncThunk(
// //   "products/fetchPage",
// //   async (
// //     params: { page?: number; limit?: number; search?: string } | undefined,
// //     { getState, rejectWithValue }
// //   ) => {
// //     try {
// //       const state = (getState() as { products: ProductsState }).products;
// //       const page = params?.page ?? state.page;
// //       const limit = params?.limit ?? state.limit;
// //       const search = (params?.search ?? state.search).trim();

// //       const qs = new URLSearchParams({
// //         page: String(page),
// //         limit: String(limit),
// //       });
// //       if (search) qs.set("search", search);

// //       const res = await fetch(`/api/products?${qs.toString()}`, {
// //         method: "GET",
// //         headers: { Accept: "application/json" },
// //         credentials: "same-origin",
// //       });
// //       const json = await res.json().catch(() => null);
// //       if (!res.ok) {
// //         return rejectWithValue(json?.message || "Failed to fetch products");
// //       }

// //       let rawList: IProduct[] = Array.isArray(json?.data)
// //         ? json.data
// //         : Array.isArray(json)
// //           ? json
// //           : [];
// //       let total = typeof json?.total === "number" ? json.total : rawList.length;

// //       // Client-side fallback if backend/proxy returns unsliced list
// //       if (rawList.length > limit) {
// //         if (search) {
// //           const q = search.toLowerCase();
// //           rawList = rawList.filter((p) =>
// //             [p.product_title, p.barcode ?? "", p.product_slug ?? ""].some((v) =>
// //               v.toLowerCase().includes(q)
// //             )
// //           );
// //         }
// //         total = rawList.length;
// //         const start = (page - 1) * limit;
// //         rawList = rawList.slice(start, start + limit);
// //       }

// //       const totalPages = Math.max(1, Math.ceil(total / limit));
// //       const queryKey = `${page}:${limit}:${search}`;
// //       return { items: rawList, total, totalPages, page, limit, queryKey };
// //     } catch (err) {
// //       return rejectWithValue(err instanceof Error ? err.message : "Failed to fetch products");
// //     }
// //   }
// // );
// export const fetchProductsPage = createAsyncThunk(
//   "products/fetchPage",
//   async (
//     params: { page?: number; limit?: number; search?: string; merchantId?: string } | undefined,
//     { getState, rejectWithValue }
//   ) => {

//     console.log("fetchProductsPage params:", params); // Debugging line
//     try {
//       const state = (getState() as { products: ProductsState }).products;
//       const page = params?.page ?? state.page;
//       const limit = params?.limit ?? state.limit;
//       const search = (params?.search ?? state.search).trim();
//       const merchantId = params?.merchantId ?? "";

//       const qs = new URLSearchParams({ page: String(page), limit: String(limit) });
//       if (search) qs.set("search", search);
//       if (merchantId) qs.set("merchant_id", merchantId);

//       const res = await fetch(`/api/products?${qs.toString()}`, {
//         method: "GET",
//         headers: { Accept: "application/json" },
//         credentials: "same-origin",
//       });
//       const json = await res.json().catch(() => null);
//       if (!res.ok) {
//         return rejectWithValue(json?.message || "Failed to fetch products");
//       }

//       let rawList: IProduct[] = Array.isArray(json?.data)
//         ? json.data
//         : Array.isArray(json)
//           ? json
//           : [];
//       let total = typeof json?.total === "number" ? json.total : rawList.length;

//       // Client-side fallback if backend/proxy returns unsliced list
//       if (rawList.length > limit) {
//         if (merchantId) {
//           rawList = rawList.filter((p) => String(p.merchant_id) === merchantId);
//         }
//         if (search) {
//           const q = search.toLowerCase();
//           rawList = rawList.filter((p) =>
//             [p.product_title, p.barcode ?? "", p.product_slug ?? ""].some((v) =>
//               v.toLowerCase().includes(q)
//             )
//           );
//         }
//         total = rawList.length;
//         const start = (page - 1) * limit;
//         rawList = rawList.slice(start, start + limit);
//       }

//       const totalPages = Math.max(1, Math.ceil(total / limit));
//       const queryKey = `${merchantId}:${page}:${limit}:${search}`;
//       return { items: rawList, total, totalPages, page, limit, queryKey };
//     } catch (err) {
//       return rejectWithValue(err instanceof Error ? err.message : "Failed to fetch products");
//     }
//   }
// );
// export const createProductThunk = createAsyncThunk(
//   "products/create",
//   async (payload: ProductSubmitPayload, { rejectWithValue }) => {
//     try {
//       return await createProduct(payload);
//     } catch (err) {
//       return rejectWithValue(err instanceof Error ? err.message : "Failed to create product");
//     }
//   }
// );

// export const updateProductThunk = createAsyncThunk(
//   "products/update",
//   async (
//     { id, payload }: { id: string; payload: Partial<ProductSubmitPayload> & Partial<IProduct> },
//     { rejectWithValue }
//   ) => {
//     try {
//       const updated = await updateProduct(id, payload);
//       return { id, updated };
//     } catch (err) {
//       return rejectWithValue(err instanceof Error ? err.message : "Failed to update product");
//     }
//   }
// );

// export const updateProductStatusThunk = createAsyncThunk(
//   "products/updateStatus",
//   async (
//     { id, flags }: { id: string; flags: ProductStatusFlags },
//     { rejectWithValue }
//   ) => {
//     try {
//       const updated = await updateProductStatus(id, flags);
//       return { id, flags, updated };
//     } catch (err) {
//       return rejectWithValue(
//         err instanceof Error ? err.message : "Failed to update product status"
//       );
//     }
//   }
// );

// const productsSlice = createSlice({
//   name: "products",
//   initialState,
//   reducers: {
//     setProductPage(state, action: PayloadAction<number>) {
//       state.page = Math.max(1, action.payload);
//     },
//     setProductLimit(state, action: PayloadAction<number>) {
//       state.limit = action.payload;
//       state.page = 1;
//     },
//     setProductSearch(state, action: PayloadAction<string>) {
//       state.search = action.payload;
//       state.page = 1;
//     },
//   },
//   extraReducers: (builder) => {
//     builder
//       .addCase(fetchProductsPage.pending, (state) => {
//         state.loading = true;
//         state.error = null;
//       })
//       .addCase(fetchProductsPage.fulfilled, (state, action) => {
//         state.loading = false;
//         state.items = action.payload.items;
//         state.total = action.payload.total;
//         state.totalPages = action.payload.totalPages;
//         state.page = action.payload.page;
//         state.limit = action.payload.limit;
//         state.lastQueryKey = action.payload.queryKey;
//       })
//       .addCase(fetchProductsPage.rejected, (state, action) => {
//         state.loading = false;
//         state.error = (action.payload as string) || "Failed to load products";
//       })
//       .addCase(createProductThunk.fulfilled, (state, action) => {
//         state.items = [action.payload, ...state.items].slice(0, state.limit);
//         state.total += 1;
//         state.totalPages = Math.max(1, Math.ceil(state.total / state.limit));
//         state.lastQueryKey = "";
//       })
//       .addCase(updateProductThunk.fulfilled, (state, action) => {
//         const { id, updated } = action.payload;
//         state.items = state.items.map((p) => (p._id === id ? { ...p, ...updated } : p));
//       })
//       .addCase(updateProductStatusThunk.fulfilled, (state, action) => {
//         const { id, flags, updated } = action.payload;
//         state.items = state.items.map((p) =>
//           p._id === id ? { ...p, ...flags, ...updated } : p
//         );
//       });
//   },
// });

// export const { setProductPage, setProductLimit, setProductSearch } = productsSlice.actions;
// export default productsSlice.reducer;



import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import {
  createProduct,
  updateProduct,
  updateProductStatus,
  type ProductStatusFlags,
} from "./api";
import type { IProduct, ProductSubmitPayload } from "./types";

export interface ProductsState {
  items: IProduct[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  search: string;
  lastQueryKey: string;
  loading: boolean;
  error: string | null;
}

const initialState: ProductsState = {
  items: [],
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
  search: "",
  lastQueryKey: "",
  loading: false,
  error: null,
};

export const fetchProductsPage = createAsyncThunk(
  "products/fetchPage",
  async (
    params: { page?: number; limit?: number; search?: string; merchantId?: string } | undefined,
    { getState, rejectWithValue }
  ) => {
    try {
      const state = (getState() as { products: ProductsState }).products;
      const page = params?.page ?? state.page;
      const limit = params?.limit ?? state.limit;
      const search = (params?.search ?? state.search).trim();
      const merchantId = params?.merchantId ?? "";

      const qs = new URLSearchParams({ page: String(page), limit: String(limit) });
      if (search) qs.set("search", search);
      if (merchantId) qs.set("merchant_id", merchantId);

      const res = await fetch(`/api/products?${qs.toString()}`, {
        method: "GET",
        headers: { Accept: "application/json" },
        credentials: "same-origin",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        return rejectWithValue(json?.message || "Failed to fetch products");
      }

      let rawList: IProduct[] = Array.isArray(json?.data)
        ? json.data
        : Array.isArray(json)
          ? json
          : [];
      // The backend returns the total inside "pagination"
      let total: number = json?.pagination?.total ?? json?.total ?? rawList.length;

      // Client-side fallback if backend/proxy returns unsliced list
      if (rawList.length > limit) {
        if (merchantId) {
          rawList = rawList.filter((p) => String(p.merchant_id) === merchantId);
        }
        if (search) {
          const q = search.toLowerCase();
          rawList = rawList.filter((p) =>
            [p.product_title, p.barcode ?? "", p.product_slug ?? ""].some((v) =>
              v.toLowerCase().includes(q)
            )
          );
        }
        total = rawList.length;
        const start = (page - 1) * limit;
        rawList = rawList.slice(start, start + limit);
      }

      const totalPages = Math.max(1, Math.ceil(total / limit));
      // Must match currentQueryKey in products-list.tsx
      const queryKey = `${merchantId}:${page}:${limit}:${search}`;
      return { items: rawList, total, totalPages, page, limit, queryKey };
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Failed to fetch products");
    }
  }
);

export const createProductThunk = createAsyncThunk(
  "products/create",
  async (payload: ProductSubmitPayload, { rejectWithValue }) => {
    try {
      return await createProduct(payload);
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Failed to create product");
    }
  }
);

export const updateProductThunk = createAsyncThunk(
  "products/update",
  async (
    { id, payload }: { id: string; payload: Partial<ProductSubmitPayload> & Partial<IProduct> },
    { rejectWithValue }
  ) => {
    try {
      const updated = await updateProduct(id, payload);
      return { id, updated };
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Failed to update product");
    }
  }
);

export const updateProductStatusThunk = createAsyncThunk(
  "products/updateStatus",
  async (
    { id, flags }: { id: string; flags: ProductStatusFlags },
    { rejectWithValue }
  ) => {
    try {
      const updated = await updateProductStatus(id, flags);
      return { id, flags, updated };
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "Failed to update product status"
      );
    }
  }
);

const productsSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    setProductPage(state, action: PayloadAction<number>) {
      state.page = Math.max(1, action.payload);
    },
    setProductLimit(state, action: PayloadAction<number>) {
      state.limit = action.payload;
      state.page = 1;
    },
    setProductSearch(state, action: PayloadAction<string>) {
      state.search = action.payload;
      state.page = 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProductsPage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProductsPage.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.total = action.payload.total;
        state.totalPages = action.payload.totalPages;
        state.page = action.payload.page;
        state.limit = action.payload.limit;
        state.lastQueryKey = action.payload.queryKey;
      })
      .addCase(fetchProductsPage.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to load products";
      })
      .addCase(createProductThunk.fulfilled, (state, action) => {
        state.items = [action.payload, ...state.items].slice(0, state.limit);
        state.total += 1;
        state.totalPages = Math.max(1, Math.ceil(state.total / state.limit));
        state.lastQueryKey = "";
      })
      .addCase(updateProductThunk.fulfilled, (state, action) => {
        const { id, updated } = action.payload;
        state.items = state.items.map((p) => (p._id === id ? { ...p, ...updated } : p));
      })
      .addCase(updateProductStatusThunk.fulfilled, (state, action) => {
        const { id, flags, updated } = action.payload;
        state.items = state.items.map((p) =>
          p._id === id ? { ...p, ...flags, ...updated } : p
        );
      });
  },
});

export const { setProductPage, setProductLimit, setProductSearch } = productsSlice.actions;
export default productsSlice.reducer;