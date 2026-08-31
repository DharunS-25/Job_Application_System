import * as Yup from 'yup';
import { FILE_LIMITS } from '/constants';

// Common validation schemas
export const loginSchema = Yup.object({
  email: Yup.string()
    .email('Invalid email address')
    .required('Email is required'),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required')
});

export const registerSchema = Yup.object({
  name: Yup.string()
    .min(3, 'Name must be at least 3 characters')
    .required('Name is required'),
  email: Yup.string()
    .email('Invalid email address')
    .required('Email is required'),
  password: Yup.string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password'), null], 'Passwords must match')
    .required('Confirm password is required'),
  role: Yup.string()
    .oneOf(['user', 'admin'], 'Invalid role')
    .default('user')
});

export const jobSchema = Yup.object({
  title: Yup.string()
    .min(5, 'Title must be at least 5 characters')
    .required('Job title is required'),
  company: Yup.string()
    .required('Company name is required'),
  location: Yup.string()
    .required('Location is required'),
  type: Yup.string()
    .oneOf(['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote'], 'Invalid job type')
    .required('Job type is required'),
  description: Yup.string()
    .min(100, 'Description must be at least 100 characters')
    .required('Description is required'),
  requirements: Yup.array()
    .of(Yup.string())
    .min(1, 'At least one requirement is required'),
  salary: Yup.object({
    min: Yup.number()
      .min(0, 'Minimum salary must be positive')
      .nullable(),
    max: Yup.number()
      .min(Yup.ref('min'), 'Maximum salary must be greater than minimum')
      .nullable(),
    currency: Yup.string()
      .default('USD')
  })
});

export const profileSchema = Yup.object({
  name: Yup.string()
    .min(3, 'Name must be at least 3 characters')
    .required('Name is required'),
  email: Yup.string()
    .email('Invalid email address')
    .required('Email is required'),
  phone: Yup.string()
    .matches(/^[0-9]{10}$/, 'Phone number must be 10 digits')
    .nullable(),
  address: Yup.string()
    .nullable(),
  skills: Yup.array()
    .of(Yup.string()),
  education: Yup.array()
    .of(
      Yup.object({
        institution: Yup.string().required('Institution is required'),
        degree: Yup.string().required('Degree is required'),
        year: Yup.string().required('Year is required')
      })
    )
});

export const applicationSchema = Yup.object({
  coverLetter: Yup.string()
    .max(2000, 'Cover letter must be less than 2000 characters')
    .nullable()
});

// File validation
export const validateFile = (file) => {
  const errors = [];

  if (!FILE_LIMITS.ALLOWED_TYPES.includes(file.type)) {
    errors.push(`File type ${file.type} is not allowed`);
  }

  if (file.size > FILE_LIMITS.MAX_SIZE) {
    errors.push(`File size ${(file.size / 1024 / 1024).toFixed(2)}MB exceeds limit of ${FILE_LIMITS.MAX_SIZE / 1024 / 1024}MB`);
  }

  return errors;
};

// Form validation helpers
export const validateForm = async (schema, values) => {
  try {
    await schema.validate(values, { abortEarly: false });
    return { isValid: true, errors: {} };
  } catch (error) {
    const errors = {};
    error.inner.forEach(err => {
      errors[err.path] = err.message;
    });
    return { isValid: false, errors };
  }
};

// Password strength checker
export const checkPasswordStrength = (password) => {
  const strength = {
    score: 0,
    feedback: []
  };

  if (password.length >= 8) strength.score++;
  if (/[A-Z]/.test(password)) strength.score++;
  if (/[a-z]/.test(password)) strength.score++;
  if (/[0-9]/.test(password)) strength.score++;
  if (/[^A-Za-z0-9]/.test(password)) strength.score++;

  if (strength.score < 3) {
    strength.feedback.push('Weak password');
  } else if (strength.score < 5) {
    strength.feedback.push('Moderate password');
  } else {
    strength.feedback.push('Strong password');
  }

  return strength;
};

// Email validation
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Phone validation
export const isValidPhone = (phone) => {
  const phoneRegex = /^[0-9]{10}$/;
  return phoneRegex.test(phone);
};

// URL validation
export const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch (error) {
    return false;
  }
};

// Number range validation
export const isNumberInRange = (value, min, max) => {
  const num = parseFloat(value);
  return !isNaN(num) && num >= min && num <= max;
};

// Required field validation
export const isRequired = (value) => {
  if (Array.isArray(value)) {
    return value.length > 0;
  }
  return value !== null && value !== undefined && value.toString().trim() !== '';
};

// Validation error formatter
export const formatValidationErrors = (errors) => {
  return Object.entries(errors).map(([field, message]) => ({
    field,
    message
  }));
};