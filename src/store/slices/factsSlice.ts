import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { Company, MetricKey, MetricRow } from "@/types/sec";

type MetricBucket = {
  rows: MetricRow[];
  conceptName: string | null;
  label: string | null;
};

type FactsPayload = {
  cik: string;
  entityName: string;
  metrics: Record<MetricKey, MetricBucket>;
};

type FactsState = {
  selected: Company | null;
  data: FactsPayload | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
  activeMetric: MetricKey;
  yearRange: [number, number] | null;
};

const initialState: FactsState = {
  selected: null,
  data: null,
  status: "idle",
  error: null,
  activeMetric: "Revenues",
  yearRange: null,
};

export const loadFacts = createAsyncThunk<FactsPayload, string>(
  "facts/load",
  async (cik) => {
    const res = await fetch(`/api/facts/${cik}`);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || "Failed to load financial facts");
    }
    return (await res.json()) as FactsPayload;
  }
);

const factsSlice = createSlice({
  name: "facts",
  initialState,
  reducers: {
    selectCompany(state, action: PayloadAction<Company | null>) {
      state.selected = action.payload;
      if (!action.payload) {
        state.data = null;
        state.status = "idle";
        state.error = null;
        state.yearRange = null;
      }
    },
    setActiveMetric(state, action: PayloadAction<MetricKey>) {
      state.activeMetric = action.payload;
    },
    setYearRange(state, action: PayloadAction<[number, number] | null>) {
      state.yearRange = action.payload;
    },
    clearFacts(state) {
      state.selected = null;
      state.data = null;
      state.status = "idle";
      state.error = null;
      state.yearRange = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadFacts.pending, (state) => {
        state.status = "loading";
        state.error = null;
        state.data = null;
        state.yearRange = null;
      })
      .addCase(loadFacts.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.data = action.payload;
        const rows = action.payload.metrics[state.activeMetric]?.rows ?? [];
        if (rows.length) {
          state.yearRange = [rows[0].fy, rows[rows.length - 1].fy];
        }
      })
      .addCase(loadFacts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "Unknown error";
      });
  },
});

export const { selectCompany, setActiveMetric, setYearRange, clearFacts } =
  factsSlice.actions;

export default factsSlice.reducer;
