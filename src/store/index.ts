import { configureStore } from "@reduxjs/toolkit";
import companies from "./slices/companiesSlice";
import facts from "./slices/factsSlice";

export const makeStore = () =>
  configureStore({
    reducer: { companies, facts },
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
