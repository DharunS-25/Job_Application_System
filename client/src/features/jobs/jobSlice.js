import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import jobService from './jobService';

// Get user from localStorage (optional, remove if not needed)
// const user = JSON.parse(localStorage.getItem('user'));

// Async thunks
export const getJobs = createAsyncThunk(
  'jobs/getJobs',
  async (params, { rejectWithValue }) => {
    try {
      return await jobService.getJobs(params);
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch jobs');
    }
  }
);

export const getJob = createAsyncThunk(
  'jobs/getJob',
  async (id, { rejectWithValue }) => {
    try {
      return await jobService.getJob(id);
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to fetch job');
    }
  }
);

export const createJob = createAsyncThunk(
  'jobs/createJob',
  async (jobData, { rejectWithValue }) => {
    try {
      return await jobService.createJob(jobData);
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to create job');
    }
  }
);

export const updateJob = createAsyncThunk(
  'jobs/updateJob',
  async ({ id, jobData }, { rejectWithValue }) => {
    try {
      return await jobService.updateJob(id, jobData);
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to update job');
    }
  }
);

export const deleteJob = createAsyncThunk(
  'jobs/deleteJob',
  async (id, { rejectWithValue }) => {
    try {
      await jobService.deleteJob(id);
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to delete job');
    }
  }
);

export const searchJobs = createAsyncThunk(
  'jobs/searchJobs',
  async (keyword, { rejectWithValue }) => {
    try {
      return await jobService.searchJobs(keyword);
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Search failed');
    }
  }
);

const initialState = {
  jobs: [],
  job: null,
  isLoading: false,
  isSuccess: false,
  isError: false,
  error: null,
  total: 0,
  pagination: {}
};

const jobSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    reset: (state) => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
      state.isError = false;
    },
    clearJob: (state) => {
      state.job = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Get Jobs
      .addCase(getJobs.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.error = null;
      })
      .addCase(getJobs.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.jobs = action.payload.data || action.payload;
        state.total = action.payload.count || action.payload.length;
        state.pagination = action.payload.pagination || {};
      })
      .addCase(getJobs.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.error = action.payload;
      })
      
      // Get Single Job
      .addCase(getJob.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.error = null;
      })
      .addCase(getJob.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.job = action.payload.data || action.payload;
      })
      .addCase(getJob.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.error = action.payload;
      })
      
      // Create Job
      .addCase(createJob.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createJob.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        const newJob = action.payload.data || action.payload;
        state.jobs.unshift(newJob);
      })
      .addCase(createJob.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.error = action.payload;
      })
      
      // Update Job
      .addCase(updateJob.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(updateJob.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        const updatedJob = action.payload.data || action.payload;
        state.job = updatedJob;
        state.jobs = state.jobs.map(job => 
          job._id === updatedJob._id ? updatedJob : job
        );
      })
      .addCase(updateJob.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.error = action.payload;
      })
      
      // Delete Job
      .addCase(deleteJob.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(deleteJob.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.jobs = state.jobs.filter(job => job._id !== action.payload);
        if (state.job && state.job._id === action.payload) {
          state.job = null;
        }
      })
      .addCase(deleteJob.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.error = action.payload;
      })
      
      // Search Jobs
      .addCase(searchJobs.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(searchJobs.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.jobs = action.payload.data || action.payload;
        state.total = action.payload.count || action.payload.length;
      })
      .addCase(searchJobs.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.error = action.payload;
      });
  }
});

export const { reset, clearError, clearJob } = jobSlice.actions;
export default jobSlice.reducer;