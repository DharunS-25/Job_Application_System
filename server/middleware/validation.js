const { validationResult } = require('express-validator');
const User = require('../models/User');

// Custom validation middleware
exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(err => ({
        field: err.param,
        message: err.msg
      }))
    });
  }
  next();
};

// Check if email already exists
exports.checkEmailExists = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (user) {
      return res.status(400).json({
        success: false,
        error: 'Email already registered'
      });
    }
    next();
  } catch (err) {
    next(err);
  }
};

// Validate file upload
exports.validateFileUpload = (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      error: 'Please upload a file'
    });
  }

  // Check file type
  const allowedTypes = ['application/pdf', 'application/msword', 
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
  
  if (!allowedTypes.includes(req.file.mimetype)) {
    return res.status(400).json({
      success: false,
      error: 'Only PDF and DOC files are allowed'
    });
  }

  // Check file size (5MB max)
  if (req.file.size > 5 * 1024 * 1024) {
    return res.status(400).json({
      success: false,
      error: 'File size must be less than 5MB'
    });
  }

  next();
};

// Validate job application
exports.validateApplication = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.jobId);
    
    if (!job) {
      return res.status(404).json({
        success: false,
        error: 'Job not found'
      });
    }

    if (job.status !== 'active') {
      return res.status(400).json({
        success: false,
        error: 'This job is no longer accepting applications'
      });
    }

    // Check if user has resume
    if (!req.user.resume) {
      return res.status(400).json({
        success: false,
        error: 'Please upload your resume before applying'
      });
    }

    next();
  } catch (err) {
    next(err);
  }
};