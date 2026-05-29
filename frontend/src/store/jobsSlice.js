import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';

export const fetchJobs = createAsyncThunk('jobs/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/jobs', { params });
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to load jobs.');
  }
});

export const fetchJob = createAsyncThunk('jobs/fetchOne', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/jobs/${id}`);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to load job.');
  }
});

export const createJob = createAsyncThunk('jobs/create', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/jobs', payload);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to post job.');
  }
});

const jobsSlice = createSlice({
  name: 'jobs',
  initialState: {
    list: [],
    current: null,
    loading: false,
    error: null,
    filters: { query: '', budget: '', skills: [], status: 'open' },
  },
  reducers: {
    setFilters(state, action) { state.filters = { ...state.filters, ...action.payload }; },
    clearFilters(state) { state.filters = { query: '', budget: '', skills: [], status: 'open' }; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchJobs.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchJobs.fulfilled, (state, action) => { state.loading = false; state.list = action.payload.jobs || action.payload; })
      .addCase(fetchJobs.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(fetchJob.fulfilled, (state, action) => { state.current = action.payload.job || action.payload; })
      .addCase(createJob.fulfilled, (state, action) => {
        const newJob = action.payload.job;
        if (newJob) state.list.unshift(newJob);
      });
  },
});

export const { setFilters, clearFilters } = jobsSlice.actions;
export default jobsSlice.reducer;
