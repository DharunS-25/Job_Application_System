const express = require('express');
const {
  getJobs,
  getJob,
  createJob,
  updateJob,
  deleteJob,
  searchJobs
} = require('../controllers/jobController');

const { protect, authorize } = require('../middleware/auth');
const Job = require('../models/Job');
const mongoose = require('mongoose');

const router = express.Router();

// Public routes
router.get('/', getJobs);
router.get('/:id', getJob);
router.get('/search/:keyword', searchJobs);

// Batch endpoint for fetching multiple jobs
router.post('/batch', protect, async (req, res) => {
  try {
    const { ids } = req.body;
    
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Please provide an array of job IDs'
      });
    }
    
    // Filter valid MongoDB ObjectIds
    const validIds = ids.filter(id => mongoose.Types.ObjectId.isValid(id));
    
    if (validIds.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No valid job IDs provided'
      });
    }
    
    const jobs = await Job.find({ 
      _id: { $in: validIds } 
    })
    .select('title company location type salary description requirements benefits skills experienceLevel category status postedBy createdAt')
    .populate('postedBy', 'name email profilePicture')
    .lean();
    
    // Create a map for easy lookup
    const jobsMap = {};
    jobs.forEach(job => {
      jobsMap[job._id.toString()] = job;
    });
    
    // Return jobs in the same order as requested IDs
    const orderedJobs = validIds.map(id => jobsMap[id] || null).filter(job => job !== null);
    
    res.status(200).json({
      success: true,
      count: orderedJobs.length,
      data: orderedJobs,
      message: orderedJobs.length < validIds.length ? 'Some jobs could not be found' : 'Jobs fetched successfully'
    });
    
  } catch (err) {
    console.error('Error in batch jobs endpoint:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch jobs'
    });
  }
});

// Get single job details with full information
router.get('/details/:id', protect, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .select('title company location type salary description requirements benefits skills experienceLevel category status postedBy applicants createdAt')
      .populate('postedBy', 'name email profilePicture')
      .populate('applicants.user', 'name email profilePicture')
      .lean();
    
    if (!job) {
      return res.status(404).json({
        success: false,
        error: 'Job not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: job
    });
    
  } catch (err) {
    console.error('Error fetching job details:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch job details'
    });
  }
});

// Get jobs posted by current user
router.get('/my/jobs', protect, authorize('admin'), async (req, res) => {
  try {
    const jobs = await Job.find({ postedBy: req.user.id })
      .select('title company location type status applicants createdAt')
      .populate('applicants.user', 'name email')
      .sort('-createdAt')
      .lean();
    
    res.status(200).json({
      success: true,
      count: jobs.length,
      data: jobs
    });
    
  } catch (err) {
    console.error('Error fetching user jobs:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch your jobs'
    });
  }
});

// Protected routes (admin only)
router.post('/', protect, authorize('admin'), createJob);
router.put('/:id', protect, authorize('admin'), updateJob);
router.delete('/:id', protect, authorize('admin'), deleteJob);

// Update job status
router.put('/:id/status', protect, authorize('admin'), async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['active', 'closed'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Status must be either active or closed'
      });
    }
    
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    
    if (!job) {
      return res.status(404).json({
        success: false,
        error: 'Job not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: `Job status updated to ${status}`,
      data: job
    });
    
  } catch (err) {
    console.error('Error updating job status:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to update job status'
    });
  }
});

// Get similar jobs
router.get('/:id/similar', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({
        success: false,
        error: 'Job not found'
      });
    }
    
    const similarJobs = await Job.find({
      _id: { $ne: job._id },
      $or: [
        { category: job.category },
        { type: job.type },
        { location: { $regex: job.location.split(',')[0], $options: 'i' } },
        { skills: { $in: job.skills || [] } }
      ],
      status: 'active'
    })
    .select('title company location type salary createdAt')
    .limit(5)
    .sort('-createdAt')
    .lean();
    
    res.status(200).json({
      success: true,
      count: similarJobs.length,
      data: similarJobs
    });
    
  } catch (err) {
    console.error('Error fetching similar jobs:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch similar jobs'
    });
  }
});

module.exports = router;