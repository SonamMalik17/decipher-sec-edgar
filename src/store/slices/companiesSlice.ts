import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { Company } from "@/types/sec";

type CompaniesState = {
  list: Company[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
};

const initialState: CompaniesState = {
  list: [],
  status: "idle",
  error: null,
};

export const loadCompanies = createAsyncThunk<Company[]>(
  "companies/load",
  async () => {
    const res = await fetch("/api/companies");
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || "Failed to load company list");
    }
    return (await res.json()) as Company[];
  }
);

const companiesSlice = createSlice({
  name: "companies",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadCompanies.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loadCompanies.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.list = action.payload;
      })
      .addCase(loadCompanies.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Unknown error";
      });
  },
});

export default companiesSlice.reducer;
