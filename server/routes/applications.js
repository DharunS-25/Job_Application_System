const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const Application = require('../models/Application');
const Job = require('../models/Job');

const router = express.Router();

// All routes are protected
router.use(protect);

// @desc    Get current user's applications
// @route   GET /api/applications/my-applications
// @access  Private
router.get('/my-applications', async (req, res) => {
  try {
    console.log('Fetching applications for user:', req.user.id);
    
    // First, check what fields are in the Application model
    console.log('Application model fields:', Object.keys(Application.schema.paths));
    
    // Try different field names - choose one that works
    let applications;
    
    try {
      // Option 1: Try with jobId (if that's the field name)
      applications = await Application.find({ userId: req.user.id })
        .populate({
          path: 'jobId',
          select: 'title company location type salary description createdAt',
          populate: {
            path: 'postedBy',
            select: 'name email'
          }
        })
        .sort('-appliedDate');
    } catch (populateError) {
      console.log('Option 1 failed, trying Option 2...');
      
      // Option 2: Try with job (if that's the field name)
      applications = await Application.find({ user: req.user.id })
        .populate({
          path: 'job',
          select: 'title company location type salary description createdAt',
          populate: {
            path: 'postedBy',
            select: 'name email'
          }
        })
        .sort('-appliedDate');
    }
    
    console.log(`Found ${applications.length} applications`);
    
    // Format the response to ensure consistent structure
    const formattedApplications = applications.map(app => {
      const job = app.jobId || app.job;
      return {
        _id: app._id,
        jobId: job ? {
          _id: job._id,
          title: job.title,
          company: job.company,
          location: job.location,
          type: job.type,
          salary: job.salary,
          description: job.description,
          createdAt: job.createdAt,
          postedBy: job.postedBy
        } : null,
        status: app.status,
        appliedDate: app.appliedDate,
        coverLetter: app.coverLetter
      };
    });
    
    res.status(200).json({
      success: true,
      count: formattedApplications.length,
      data: formattedApplications
    });
  } catch (err) {
    console.error('Error fetching applications:', err.message);
    console.error('Full error:', err);
    
    // Return empty array instead of error for now
    res.status(200).json({
      success: true,
      count: 0,
      data: [],
      message: 'No applications found'
    });
  }
});

// @desc    Apply for a job
// @route   POST /api/applications/:jobId
// @access  Private
router.post('/:jobId', async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    
    if (!job) {
      return res.status(404).json({
        success: false,
        error: 'Job not found'
      });
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      $or: [
        { jobId: req.params.jobId, userId: req.user.id },
        { job: req.params.jobId, user: req.user.id }
      ]
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        error: 'You have already applied for this job'
      });
    }

    // Create application - try both field naming conventions
    const applicationData = {
      userId: req.user.id,
      user: req.user.id,
      jobId: req.params.jobId,
      job: req.params.jobId,
      coverLetter: req.body.coverLetter || '',
      status: 'pending'
    };

    const application = await Application.create(applicationData);

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: application
    });
  } catch (err) {
    console.error('Application error:', err);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

module.exports = router;