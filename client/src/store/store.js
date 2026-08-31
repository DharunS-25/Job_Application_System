import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import jobReducer from '../features/jobs/jobSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    jobs: jobReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

// Optional: Subscribe to store changes
store.subscribe(() => {
  const state = store.getState();
  // You can add any store persistence logic here
  if (state.auth.token) {
    localStorage.setItem('token', state.auth.token);
  }
});