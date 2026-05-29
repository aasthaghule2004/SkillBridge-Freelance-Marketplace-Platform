import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';

const stored = localStorage.getItem('sb_user');
const storedToken = localStorage.getItem('sb_token');

export const loginUser = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/login', credentials);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Login failed.');
  }
});

export const registerUser = createAsyncThunk('auth/register', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/register', payload);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Registration failed.');
  }
});

export const seedDemo = createAsyncThunk('auth/seedDemo', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/seed-demo');
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Seed failed.');
  }
});

export const fetchMe = createAsyncThunk('auth/fetchMe', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/me');
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to refresh.');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: stored ? JSON.parse(stored) : null,
    token: storedToken || null,
    loading: false,
    error: null,
  },
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.error = null;
      localStorage.removeItem('sb_user');
      localStorage.removeItem('sb_token');
    },
    clearError(state) { state.error = null; },
    updateUser(state, action) {
      state.user = { ...state.user, ...action.payload };
      localStorage.setItem('sb_user', JSON.stringify(state.user));
    },
  },
  extraReducers: (builder) => {
    const handlePending = (state) => { state.loading = true; state.error = null; };
    const handleSuccess = (state, action) => {
      state.loading = false;
      state.user = action.payload.user;
      state.token = action.payload.token;
      localStorage.setItem('sb_user', JSON.stringify(action.payload.user));
      localStorage.setItem('sb_token', action.payload.token);
    };
    const handleReject = (state, action) => { state.loading = false; state.error = action.payload; };

    builder
      .addCase(loginUser.pending, handlePending)
      .addCase(loginUser.fulfilled, handleSuccess)
      .addCase(loginUser.rejected, handleReject)
      .addCase(registerUser.pending, handlePending)
      .addCase(registerUser.fulfilled, handleSuccess)
      .addCase(registerUser.rejected, handleReject)
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload.user;
        localStorage.setItem('sb_user', JSON.stringify(action.payload.user));
      });
  },
});

export const { logout, clearError, updateUser } = authSlice.actions;
export default authSlice.reducer;
