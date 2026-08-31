// Job types
export const JOB_TYPES = [
  { value: 'Full-time', label: 'Full Time' },
  { value: 'Part-time', label: 'Part Time' },
  { value: 'Contract', label: 'Contract' },
  { value: 'Internship', label: 'Internship' },
  { value: 'Remote', label: 'Remote' }
];

// Experience levels
export const EXPERIENCE_LEVELS = [
  { value: 'Entry', label: 'Entry Level' },
  { value: 'Mid', label: 'Mid Level' },
  { value: 'Senior', label: 'Senior Level' }
];

// Job categories
export const JOB_CATEGORIES = [
  'IT',
  'Marketing',
  'Finance',
  'Healthcare',
  'Education',
  'Sales',
  'Engineering',
  'Design',
  'Customer Service',
  'Human Resources',
  'Operations',
  'Other'
];

// Application statuses
export const APPLICATION_STATUS = {
  PENDING: 'pending',
  REVIEWED: 'reviewed',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected'
};

// Application status colors
export const STATUS_COLORS = {
  pending: 'warning',
  reviewed: 'info',
  accepted: 'success',
  rejected: 'danger'
};

// Application status icons
export const STATUS_ICONS = {
  pending: 'bi-clock',
  reviewed: 'bi-eye',
  accepted: 'bi-check-circle',
  rejected: 'bi-x-circle'
};

// User roles
export const USER_ROLES = {
  USER: 'user',
  ADMIN: 'admin'
};

// Salary ranges
export const SALARY_RANGES = [
  { label: 'Under $30,000', min: 0, max: 30000 },
  { label: '$30,000 - $50,000', min: 30000, max: 50000 },
  { label: '$50,000 - $80,000', min: 50000, max: 80000 },
  { label: '$80,000 - $100,000', min: 80000, max: 100000 },
  { label: 'Over $100,000', min: 100000, max: null }
];

// Sort options
export const SORT_OPTIONS = [
  { value: '-createdAt', label: 'Newest First' },
  { value: 'createdAt', label: 'Oldest First' },
  { value: 'salary.min', label: 'Salary (Low to High)' },
  { value: '-salary.min', label: 'Salary (High to Low)' },
  { value: 'title', label: 'Title (A-Z)' },
  { value: '-title', label: 'Title (Z-A)' }
];

// Pagination limits
export const PAGE_LIMITS = [10, 20, 50, 100];

// File upload limits
export const FILE_LIMITS = {
  MAX_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
};

// Date formats
export const DATE_FORMATS = {
  SHORT: 'MM/DD/YYYY',
  LONG: 'MMMM DD, YYYY',
  FULL: 'MMMM DD, YYYY hh:mm A'
};

// API endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    ME: '/auth/me',
    LOGOUT: '/auth/logout'
  },
  JOBS: {
    BASE: '/jobs',
    SEARCH: '/jobs/search'
  },
  USERS: {
    BASE: '/users',
    UPLOAD_RESUME: '/users/upload/resume',
    UPLOAD_PHOTO: '/users/upload/photo'
  },
  APPLICATIONS: {
    BASE: '/applications',
    BY_JOB: '/applications/job',
    BY_USER: '/users/:userId/applications'
  }
};

// Local storage keys
export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'user',
  THEME: 'theme',
  LANGUAGE: 'language'
};

// Validation messages
export const VALIDATION_MESSAGES = {
  REQUIRED: 'This field is required',
  EMAIL: 'Please enter a valid email address',
  MIN_LENGTH: (min) => `Must be at least ${min} characters`,
  MAX_LENGTH: (max) => `Must be at most ${max} characters`,
  PASSWORD_MATCH: 'Passwords do not match',
  FILE_SIZE: (size) => `File size must be less than ${size}MB`,
  FILE_TYPE: 'Invalid file type'
};