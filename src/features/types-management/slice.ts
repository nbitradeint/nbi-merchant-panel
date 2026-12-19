import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { fetchJson } from "@/lib/http";
import type { CatalogItem, CatalogLevel, CatalogPage } from "./types";

interface TypesManagementState {
  types: CatalogItem[];
  categories: CatalogItem[];
  subCategories: CatalogItem[];
  loading: Record<CatalogLevel, boolean>;
  error: Record<CatalogLevel, string | null>;
}

const initialState: TypesManagementState = {
  types: [],
  categories: [],
  subCategories: [],
  loading: {
    types: false,
    categories: false,
    "sub-categories": false,
  },
  error: {
    types: null,
    categories: null,
    "sub-categories": null,
  },
};

export const fetchCatalogLevel = createAsyncThunk(
  "typesManagement/fetchLevel",
  async (level: CatalogLevel, { rejectWithValue }) => {
    try {
      const res = await fetchJson<CatalogPage>(`/api/catalog/${level}?page=1&limit=500`);
      return { level, items: res.items };
    } catch (err) {
      return rejectWithValue({
        level,
        message: err instanceof Error ? err.message : `Failed to load ${level}`,
      });
    }
  }
);

export const fetchAllCatalogLevels = createAsyncThunk(
  "typesManagement/fetchAllLevels",
  async (_, { dispatch }) => {
    await Promise.all([
      dispatch(fetchCatalogLevel("types")),
      dispatch(fetchCatalogLevel("categories")),
      dispatch(fetchCatalogLevel("sub-categories")),
    ]);
  }
);

export const createCatalogItemThunk = createAsyncThunk(
  "typesManagement/createItem",
  async (
    { level, formData }: { level: CatalogLevel; formData: FormData },
    { rejectWithValue }
  ) => {
    try {
      const { item } = await fetchJson<{ item: CatalogItem }>(`/api/catalog/${level}`, {
        method: "POST",
        body: formData,
      });
      return { level, item };
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Failed to save item");
    }
  }
);

export const updateCatalogItemThunk = createAsyncThunk(
  "typesManagement/updateItem",
  async (
    { level, id, formData }: { level: CatalogLevel; id: string; formData: FormData },
    { rejectWithValue }
  ) => {
    try {
      const { item } = await fetchJson<{ item: CatalogItem }>(`/api/catalog/${level}/${id}`, {
        method: "PUT",
        body: formData,
      });
      return { level, item };
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Failed to update item");
    }
  }
);

export const toggleCatalogActiveThunk = createAsyncThunk(
  "typesManagement/toggleActive",
  async (
    { level, id, isActive }: { level: CatalogLevel; id: string; isActive: boolean },
    { rejectWithValue }
  ) => {
    try {
      await fetchJson(`/api/catalog/${level}/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive }),
      });
      return { level, id, isActive };
    } catch (err) {
      return rejectWithValue(err instanceof Error ? err.message : "Failed to update status");
    }
  }
);

function getList(state: TypesManagementState, level: CatalogLevel): CatalogItem[] {
  if (level === "types") return state.types;
  if (level === "categories") return state.categories;
  return state.subCategories;
}

function setList(state: TypesManagementState, level: CatalogLevel, items: CatalogItem[]) {
  if (level === "types") state.types = items;
  else if (level === "categories") state.categories = items;
  else state.subCategories = items;
}

const typesManagementSlice = createSlice({
  name: "typesManagement",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCatalogLevel.pending, (state, action) => {
        state.loading[action.meta.arg] = true;
        state.error[action.meta.arg] = null;
      })
      .addCase(fetchCatalogLevel.fulfilled, (state, action) => {
        const { level, items } = action.payload;
        setList(state, level, items);
        state.loading[level] = false;
      })
      .addCase(fetchCatalogLevel.rejected, (state, action) => {
        const payload = action.payload as { level: CatalogLevel; message: string } | undefined;
        const level = payload?.level ?? action.meta.arg;
        state.loading[level] = false;
        state.error[level] = payload?.message ?? "Failed to load items";
      })
      .addCase(createCatalogItemThunk.fulfilled, (state, action) => {
        const { level, item } = action.payload;
        setList(state, level, [item, ...getList(state, level)]);
      })
      .addCase(updateCatalogItemThunk.fulfilled, (state, action) => {
        const { level, item } = action.payload;
        setList(
          state,
          level,
          getList(state, level).map((existing) => (existing.id === item.id ? item : existing))
        );
      })
      .addCase(toggleCatalogActiveThunk.pending, (state, action) => {
        const { level, id, isActive } = action.meta.arg;
        setList(
          state,
          level,
          getList(state, level).map((item) => (item.id === id ? { ...item, isActive } : item))
        );
      })
      .addCase(toggleCatalogActiveThunk.rejected, (state, action) => {
        const { level, id, isActive } = action.meta.arg;
        setList(
          state,
          level,
          getList(state, level).map((item) =>
            item.id === id ? { ...item, isActive: !isActive } : item
          )
        );
      });
  },
});

export default typesManagementSlice.reducer;