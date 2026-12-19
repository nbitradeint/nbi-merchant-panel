import { configureStore } from "@reduxjs/toolkit";
import adminUsersReducer from "@/features/admin-users/slice";
import merchantsReducer from "@/features/merchants/slice";
import productsReducer from "@/features/products/slice";
import typesManagementReducer from "@/features/types-management/slice";

export const makeStore = () => {
  return configureStore({
    reducer: {
      adminUsers: adminUsersReducer,
      merchants: merchantsReducer,
      products: productsReducer,
      typesManagement: typesManagementReducer,
    },
    devTools: process.env.NODE_ENV !== "production",
  });
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];