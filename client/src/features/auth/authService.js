// client/src/features/auth/authService.js
import axios from '../../utils/axiosConfig';

const API_URL = '/api/auth';

// Register user
const register = async (userData) => {
  const response = await axios.post(`${API_URL}/register`, userData);
  
  if (response.data) {
    localStorage.setItem('user', JSON.stringify(response.data.user));
    localStorage.setItem('token', response.data.token);
  }
  
  return response.data;
};

// Login user
const login = async (userData) => {
  const response = await axios.post(`${API_URL}/login`, userData);
  
  if (response.data) {
    localStorage.setItem('user', JSON.stringify(response.data.user));
    localStorage.setItem('token', response.data.token);
  }
  
  return response.data;
};

// Logout user
const logout = () => {
  localStorage.removeItem('user');
  localStorage.removeItem('token');
};

// Get current user - UPDATED
const getMe = async () => {
  try {
    console.log('Getting user profile...');
    const response = await axios.get(`${API_URL}/me`);
    console.log('Profile API Response:', response.data);
    
    if (response.data && response.data.success) {
      // Handle different response formats
      if (response.data.user) {
        return { user: response.data.user };
      } else if (response.data.data) {
        return { user: response.data.data };
      } else {
        // Return the whole response if format is unexpected
        return response.data;
      }
    } else {
      throw new Error(response.data?.error || 'Failed to load profile');
    }
  } catch (error) {
    console.error('Profile fetch error:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status
    });
    throw error;
  }
};

// Update user profile
const updateProfile = async (userData) => {
  const response = await axios.put(`/api/users/${userData._id}`, userData);
  return response.data;
};

// Upload resume
const uploadResume = async (formData) => {
  const response = await axios.put('/api/users/upload/resume', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return response.data;
};

// Upload profile photo
const uploadProfilePhoto = async (formData) => {
  const response = await axios.put('/api/users/upload/photo', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return response.data;
};

const authService = {
  register,
  login,
  logout,
  getMe,
  updateProfile,
  uploadResume,
  uploadProfilePhoto
};

export default authService;