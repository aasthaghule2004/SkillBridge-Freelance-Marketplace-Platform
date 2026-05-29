import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';

export const fetchProposals = createAsyncThunk('proposals/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/proposals', { params });
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to load proposals.');
  }
});

export const submitProposal = createAsyncThunk('proposals/submit', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/proposals', payload);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to submit proposal.');
  }
});

export const hireFreelancer = createAsyncThunk('proposals/hire', async (proposalId, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/hire', { proposal_id: proposalId });
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to hire.');
  }
});

const proposalsSlice = createSlice({
  name: 'proposals',
  initialState: { list: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProposals.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchProposals.fulfilled, (state, action) => { state.loading = false; state.list = action.payload.proposals || action.payload; })
      .addCase(fetchProposals.rejected, (state, action) => { state.loading = false; state.error = action.payload; });
  },
});

export default proposalsSlice.reducer;
