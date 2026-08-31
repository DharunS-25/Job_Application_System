import axios from '../../utils/axiosConfig';

const API_URL = '/api/jobs';

// Get all jobs with filters
const getJobs = async (params = {}) => {
  const response = await axios.get(API_URL, { params });
  return response.data;
};

// Get single job
const getJob = async (id) => {
  const response = await axios.get(`${API_URL}/${id}`);
  return response.data;
};

// Create new job
const createJob = async (jobData) => {
  const response = await axios.post(API_URL, jobData);
  return response.data;
};

// Update job
const updateJob = async (id, jobData) => {
  const response = await axios.put(`${API_URL}/${id}`, jobData);
  return response.data;
};

// Delete job
const deleteJob = async (id) => {
  const response = await axios.delete(`${API_URL}/${id}`);
  return response.data;
};

// Search jobs
const searchJobs = async (keyword) => {
  const response = await axios.get(`${API_URL}/search/${keyword}`);
  return response.data;
};

// Apply for job
const applyForJob = async (jobId, applicationData) => {
  const response = await axios.post(`${API_URL}/${jobId}/apply`, applicationData);
  return response.data;
};

// Get user applications
const getUserApplications = async (userId) => {
  const response = await axios.get(`/api/users/${userId}/applications`);
  return response.data;
};

// Get job applications
const getJobApplications = async (jobId) => {
  const response = await axios.get(`${API_URL}/${jobId}/applications`);
  return response.data;
};

// Update application status
const updateApplicationStatus = async (applicationId, status) => {
  const response = await axios.put(`/api/applications/${applicationId}/status`, { status });
  return response.data;
};

const jobService = {
  getJobs,
  getJob,
  createJob,
  updateJob,
  deleteJob,
  searchJobs,
  applyForJob,
  getUserApplications,
  getJobApplications,
  updateApplicationStatus
};

export default jobService;