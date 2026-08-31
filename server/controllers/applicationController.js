const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');

// @desc    Get user's applications
// @route   GET /api/applications/my-applications
// @access  Private
exports.getMyApplications = async (req, res, next) => {
  try {
    console.log('🔄 Fetching applications for user ID:', req.user.id);
    
    // First, let's check the Application schema
    const schemaPaths = Application.schema.paths;
    console.log('📋 Application schema fields:', Object.keys(schemaPaths));
    
    // Try different query approaches
    let applications;
    let queryMethod = '';
    
    // Method 1: Try with 'job' field (most common)
    try {
      console.log('🔄 Trying Method 1: Populating with "job" field...');
      
      applications = await Application.find({ user: req.user.id })
        .populate({
          path: 'job',
          select: 'title company location type salary description requirements postedBy createdAt',
          populate: {
            path: 'postedBy',
            select: 'name email'
          }
        })
        .sort('-appliedDate')
        .lean();
      
      queryMethod = 'job';
      console.log(`✅ Method 1 successful: Found ${applications.length} applications`);
      
    } catch (err1) {
      console.log('❌ Method 1 failed:', err1.message);
      
      // Method 2: Try with 'jobId' field (alternative naming)
      try {
        console.log('🔄 Trying Method 2: Populating with "jobId" field...');
        
        applications = await Application.find({ userId: req.user.id })
          .populate({
            path: 'jobId',
            select: 'title company location type salary description requirements postedBy createdAt',
            populate: {
              path: 'postedBy',
              select: 'name email'
            }
          })
          .sort('-appliedDate')
          .lean();
        
        // Rename jobId to job for consistency
        applications = applications.map(app => ({
          ...app,
          job: app.jobId,
          jobId: undefined
        }));
        
        queryMethod = 'jobId';
        console.log(`✅ Method 2 successful: Found ${applications.length} applications`);
        
      } catch (err2) {
        console.log('❌ Method 2 failed:', err2.message);
        
        // Method 3: Get raw applications and fetch jobs separately
        console.log('🔄 Trying Method 3: Manual job fetching...');
        
        applications = await Application.find({ 
          $or: [
            { user: req.user.id },
            { userId: req.user.id }
          ]
        })
        .sort('-appliedDate')
        .lean();
        
        console.log(`✅ Found ${applications.length} raw applications`);
        
        // Extract job IDs
        const jobIds = applications
          .map(app => app.job || app.jobId)
          .filter(id => id && mongoose.Types.ObjectId.isValid(id));
        
        console.log(`📋 Extracted ${jobIds.length} job IDs`);
        
        // Fetch jobs in batch
        if (jobIds.length > 0) {
          const jobs = await Job.find({ _id: { $in: jobIds } })
            .select('title company location type salary description requirements postedBy createdAt')
            .populate('postedBy', 'name email')
            .lean();
          
          // Create job map
          const jobMap = {};
          jobs.forEach(job => {
            jobMap[job._id.toString()] = job;
          });
          
          // Attach jobs to applications
          applications = applications.map(app => {
            const jobId = app.job || app.jobId;
            return {
              ...app,
              job: jobId ? jobMap[jobId.toString()] || { _id: jobId, title: 'Job details not available' } : null
            };
          });
        }
        
        queryMethod = 'manual';
        console.log(`✅ Method 3 completed`);
      }
    }
    
    // Log sample application for debugging
    if (applications.length > 0) {
      console.log('📋 Sample application after processing:', {
        _id: applications[0]._id,
        hasJob: !!applications[0].job,
        jobType: typeof applications[0].job,
        jobTitle: applications[0].job?.title || 'No title',
        jobKeys: applications[0].job ? Object.keys(applications[0].job) : []
      });
    }
    
    // Ensure all applications have proper structure
    const processedApplications = applications.map(app => ({
      _id: app._id,
      job: app.job || null,
      status: app.status || 'pending',
      appliedDate: app.appliedDate || app.createdAt || new Date(),
      coverLetter: app.coverLetter || '',
      resume: app.resume || null,
      user: app.user || req.user.id,
      createdAt: app.createdAt,
      updatedAt: app.updatedAt
    }));
    
    res.status(200).json({
      success: true,
      count: processedApplications.length,
      data: processedApplications,
      debug: {
        queryMethod,
        userId: req.user.id,
        timestamp: new Date().toISOString()
      }
    });
    
  } catch (err) {
    console.error('❌ Error in getMyApplications:', err.message);
    console.error('Full error:', err);
    
    // Return empty array with error message for debugging
    res.status(200).json({
      success: true,
      count: 0,
      data: [],
      error: err.message,
      message: 'Debug: Error occurred, returning empty array'
    });
  }
};

// @desc    Apply for a job
// @route   POST /api/applications/:jobId
// @access  Private
exports.applyForJob = async (req, res, next) => {
  try {
    const jobId = req.params.jobId;
    const { coverLetter } = req.body;
    
    console.log(`📝 Applying for job ${jobId} by user ${req.user.id}`);
    
    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        error: 'Job not found'
      });
    }
    
    // Check if job is active
    if (job.status !== 'active') {
      return res.status(400).json({
        success: false,
        error: 'This job is no longer accepting applications'
      });
    }
    
    // Check if user has already applied
    const existingApplication = await Application.findOne({
      job: jobId,
      user: req.user.id
    });
    
    if (existingApplication) {
      return res.status(400).json({
        success: false,
        error: 'You have already applied for this job'
      });
    }
    
    // Get user's resume if available
    const user = await User.findById(req.user.id);
    const resumeData = user.resume ? {
      filename: user.resume.filename,
      path: user.resume.path,
      uploadedAt: user.resume.uploadedAt
    } : null;
    
    // Create application
    const application = await Application.create({
      job: jobId,
      user: req.user.id,
      coverLetter: coverLetter || '',
      resume: resumeData,
      status: 'pending'
    });
    
    // Add to job's applicants array
    if (!job.applicants) {
      job.applicants = [];
    }
    
    job.applicants.push({
      user: req.user.id,
      appliedDate: new Date(),
      status: 'pending',
      resume: resumeData
    });
    
    await job.save();
    
    // Get populated application for response
    const populatedApplication = await Application.findById(application._id)
      .populate({
        path: 'job',
        select: 'title company location'
      })
      .populate('user', 'name email');
    
    res.status(201).json({
      success: true,
      message: 'Application submitted successfully!',
      data: populatedApplication
    });
    
  } catch (err) {
    console.error('Error in applyForJob:', err);
    
    // Handle duplicate key error
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        error: 'You have already applied for this job'
      });
    }
    
    next(err);
  }
};

// @desc    Get applications for a job (admin/recruiter)
// @route   GET /api/applications/job/:jobId
// @access  Private
exports.getApplicationsForJob = async (req, res, next) => {
  try {
    const jobId = req.params.jobId;
    
    console.log(`📋 Fetching applications for job ${jobId}`);
    
    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        error: 'Job not found'
      });
    }
    
    // Check authorization (job poster or admin)
    if (job.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view applications for this job'
      });
    }
    
    // Get applications
    const applications = await Application.find({ job: jobId })
      .populate('user', 'name email profilePicture skills resume')
      .sort('-appliedDate')
      .lean();
    
    // Format response
    const formattedApplications = applications.map(app => ({
      _id: app._id,
      user: app.user,
      status: app.status,
      appliedDate: app.appliedDate,
      coverLetter: app.coverLetter,
      resume: app.resume,
      createdAt: app.createdAt
    }));
    
    res.status(200).json({
      success: true,
      count: formattedApplications.length,
      data: formattedApplications,
      jobTitle: job.title,
      jobCompany: job.company
    });
    
  } catch (err) {
    console.error('Error in getApplicationsForJob:', err);
    next(err);
  }
};

// @desc    Update application status
// @route   PUT /api/applications/:id/status
// @access  Private
exports.updateApplicationStatus = async (req, res, next) => {
  try {
    const applicationId = req.params.id;
    const { status, notes } = req.body;
    
    console.log(`🔄 Updating application ${applicationId} to status: ${status}`);
    
    // Validate status
    const validStatuses = ['pending', 'reviewed', 'accepted', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status. Must be: pending, reviewed, accepted, or rejected'
      });
    }
    
    // Find application
    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({
        success: false,
        error: 'Application not found'
      });
    }
    
    // Check authorization (job poster or admin)
    const job = await Job.findById(application.job);
    if (!job) {
      return res.status(404).json({
        success: false,
        error: 'Job not found'
      });
    }
    
    if (job.postedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this application'
      });
    }
    
    // Update status
    const oldStatus = application.status;
    application.status = status;
    
    // Add to timeline if notes provided
    if (notes) {
      if (!application.timeline) {
        application.timeline = [];
      }
      application.timeline.push({
        action: 'status_changed',
        performedBy: req.user.id,
        notes: `Status changed from ${oldStatus} to ${status}. ${notes}`,
        date: new Date()
      });
    }
    
    await application.save();
    
    // Also update in job's applicants array
    if (job.applicants && job.applicants.length > 0) {
      const applicantIndex = job.applicants.findIndex(
        applicant => applicant.user.toString() === application.user.toString()
      );
      
      if (applicantIndex !== -1) {
        job.applicants[applicantIndex].status = status;
        job.applicants[applicantIndex].updatedAt = new Date();
        await job.save();
      }
    }
    
    // Get populated response
    const updatedApplication = await Application.findById(applicationId)
      .populate({
        path: 'job',
        select: 'title company'
      })
      .populate('user', 'name email');
    
    res.status(200).json({
      success: true,
      message: `Application status updated to ${status}`,
      data: updatedApplication
    });
    
  } catch (err) {
    console.error('Error in updateApplicationStatus:', err);
    next(err);
  }
};

// @desc    Get application statistics
// @route   GET /api/applications/stats
// @access  Private
exports.getApplicationStats = async (req, res, next) => {
  try {
    console.log(`📊 Getting application stats for user ${req.user.id}`);
    
    const stats = await Application.aggregate([
      {
        $match: { user: req.user._id }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    
    // Format stats
    const formattedStats = {
      total: 0,
      pending: 0,
      reviewed: 0,
      accepted: 0,
      rejected: 0
    };
    
    stats.forEach(stat => {
      formattedStats.total += stat.count;
      formattedStats[stat._id] = stat.count;
    });
    
    res.status(200).json({
      success: true,
      data: formattedStats
    });
    
  } catch (err) {
    console.error('Error in getApplicationStats:', err);
    next(err);
  }
};

// @desc    Withdraw application
// @route   DELETE /api/applications/:id
// @access  Private
exports.withdrawApplication = async (req, res, next) => {
  try {
    const applicationId = req.params.id;
    
    console.log(`🗑️ Withdrawing application ${applicationId} by user ${req.user.id}`);
    
    // Find application
    const application = await Application.findById(applicationId);
    if (!application) {
      return res.status(404).json({
        success: false,
        error: 'Application not found'
      });
    }
    
    // Check authorization (only applicant can withdraw)
    if (application.user.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to withdraw this application'
      });
    }
    
    // Remove from job's applicants array
    const job = await Job.findById(application.job);
    if (job && job.applicants) {
      job.applicants = job.applicants.filter(
        applicant => applicant.user.toString() !== req.user.id
      );
      await job.save();
    }
    
    // Delete application
    await application.deleteOne();
    
    res.status(200).json({
      success: true,
      message: 'Application withdrawn successfully'
    });
    
  } catch (err) {
    console.error('Error in withdrawApplication:', err);
    next(err);
  }
};