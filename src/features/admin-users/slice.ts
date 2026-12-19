import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import {
  banAdminUserAction,
  createAdminUserAction,
  setAdminUserActiveAction,
  unbanAdminUserAction,
  updateAdminUserPasswordAction,
} from "./actions";
import type { CreateAdminUserInput } from "./schema";
import type { AdminUser } from "./types";

export interface AdminUsersState {
  items: AdminUser[];
  initialized: boolean;
  loading: boolean;
  error: string | null;
  search: string;
}

const initialState: AdminUsersState = {
  items: [],
  initialized: false,
  loading: false,
  error: null,
  search: "",
};

export const fetchAdminUsers = createAsyncThunk(
  "adminUsers/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const res = await fetch("/api/admin-users", {
        method: "GET",
        headers: { Accept: "application/json" },
        credentials: "include",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        return rejectWithValue(json?.message || "Failed to load admin users");
      }
      return (Array.isArray(json?.data) ? json.data : []) as AdminUser[];
    } catch (err) {
      return rejectWithValue(
        err instanceof Error ? err.message : "Failed to load admin users"
      );
    }
  }
);

export const createAdminUserThunk = createAsyncThunk(
  "adminUsers/create",
  async (input: CreateAdminUserInput, { rejectWithValue }) => {
    const result = await createAdminUserAction(input);
    if (!result.ok) {
      return rejectWithValue(result.error);
    }
    return result.data;
  }
);

export const toggleAdminUserActiveThunk = createAsyncThunk(
  "adminUsers/toggleActive",
  async (
    { id, isActive }: { id: string; isActive: boolean },
    { rejectWithValue }
  ) => {
    const result = await setAdminUserActiveAction(id, isActive);
    if (!result.ok) {
      return rejectWithValue(result.error);
    }
    return { id, isActive };
  }
);

export const banAdminUserThunk = createAsyncThunk(
  "adminUsers/ban",
  async (
    { id, reason }: { id: string; reason: string },
    { rejectWithValue }
  ) => {
    const result = await banAdminUserAction(id, reason);
    if (!result.ok) {
      return rejectWithValue(result.error);
    }
    return { id, reason };
  }
);

export const unbanAdminUserThunk = createAsyncThunk(
  "adminUsers/unban",
  async (id: string, { rejectWithValue }) => {
    const result = await unbanAdminUserAction(id);
    if (!result.ok) {
      return rejectWithValue(result.error);
    }
    return id;
  }
);

export const updateAdminUserPasswordThunk = createAsyncThunk(
  "adminUsers/updatePassword",
  async (
    { id, password }: { id: string; password: string },
    { rejectWithValue }
  ) => {
    const result = await updateAdminUserPasswordAction(id, password);
    if (!result.ok) {
      return rejectWithValue(result.error);
    }
    return id;
  }
);

const adminUsersSlice = createSlice({
  name: "adminUsers",
  initialState,
  reducers: {
    setAdminUsersSearch(state, action: PayloadAction<string>) {
      state.search = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.initialized = true;
        state.items = action.payload;
      })
      .addCase(fetchAdminUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to load admin users";
      })
      .addCase(createAdminUserThunk.fulfilled, (state, action) => {
        state.items = [action.payload, ...state.items];
      })
      .addCase(toggleAdminUserActiveThunk.fulfilled, (state, action) => {
        const { id, isActive } = action.payload;
        state.items = state.items.map((u) =>
          u.id === id ? { ...u, isActive } : u
        );
      })
      .addCase(banAdminUserThunk.fulfilled, (state, action) => {
        const { id, reason } = action.payload;
        state.items = state.items.map((u) =>
          u.id === id ? { ...u, isBanned: true, bannedReason: reason } : u
        );
      })
      .addCase(unbanAdminUserThunk.fulfilled, (state, action) => {
        const id = action.payload;
        state.items = state.items.map((u) =>
          u.id === id ? { ...u, isBanned: false, bannedReason: null } : u
        );
      });
  },
});

export const { setAdminUsersSearch } = adminUsersSlice.actions;
export default adminUsersSlice.reducer;