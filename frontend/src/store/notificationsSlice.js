import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';

export const fetchNotifications = createAsyncThunk('notifications/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/notifications');
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed.');
  }
});

export const markAllRead = createAsyncThunk('notifications/markAllRead', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/notifications/read-all');
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed.');
  }
});

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState: { list: [], loading: false },
  reducers: {
    addNotification(state, action) { state.list.unshift(action.payload); },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.list = action.payload.notifications || action.payload;
      })
      .addCase(markAllRead.fulfilled, (state) => {
        state.list = state.list.map((n) => ({ ...n, read_at: new Date().toISOString() }));
      });
  },
});

export const { addNotification } = notificationsSlice.actions;
export default notificationsSlice.reducer;
