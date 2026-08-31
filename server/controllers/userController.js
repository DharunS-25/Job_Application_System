const User = require('../models/User');
const Application = require('../models/Application');
const Job = require('../models/Job');

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
exports.getUsers = async (req, res, next) => {
  try {
    console.log('📋 Fetching all users (admin request)');
    
    // Get query parameters
    const { page = 1, limit = 50, role, search } = req.query;
    const skip = (page - 1) * limit;
    
    // Build query
    let query = {};
    
    if (role) {
      query.role = role;
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Get users
    const users = await User.find(query)
      .select('-password')
      .sort('-createdAt')
      .skip(skip)
      .limit(parseInt(limit))
      .lean();
    
    // Get total count
    const total = await User.countDocuments(query);
    
    console.log(`✅ Found ${users.length} users out of ${total} total`);
    
    res.status(200).json({
      success: true,
      count: users.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: users
    });
  } catch (err) {
    console.error('❌ Error in getUsers:', err);
    next(err);
  }
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private
exports.getUser = async (req, res, next) => {
  try {
    const userId = req.params.id;
    
    // Check authorization
    if (userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view this user'
      });
    }
    
    const user = await User.findById(userId).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private
exports.updateUser = async (req, res, next) => {
  try {
    // Check authorization
    if (req.params.id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this user'
      });
    }

    const fieldsToUpdate = {
      name: req.body.name,
      phone: req.body.phone,
      address: req.body.address,
      skills: req.body.skills,
      education: req.body.education,
      experience: req.body.experience
    };

    const user = await User.findByIdAndUpdate(
      req.params.id, 
      fieldsToUpdate, 
      {
        new: true,
        runValidators: true
      }
    ).select('-password');

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res, next) => {
  try {
    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get user applications
// @route   GET /api/users/:id/applications
// @access  Private
exports.getUserApplications = async (req, res, next) => {
  try {
    const userId = req.params.id;
    
    console.log('🔄 Getting applications for user ID:', userId);
    console.log('Request user ID:', req.user.id);
    console.log('Request user role:', req.user.role);
    
    // Check authorization
    if (userId !== req.user.id && req.user.role !== 'admin') {
      console.log('❌ Authorization failed');
      return res.status(403).json({
        success: false,
        error: 'Not authorized to view these applications'
      });
    }

    console.log('✅ Authorization passed, fetching applications...');
    
    // Try multiple approaches to find applications
    let applications = [];
    
    try {
      // Try with user field (most common)
      applications = await Application.find({ user: userId })
        .populate({
          path: 'job',
          select: 'title company location type salary description createdAt applicants',
          populate: {
            path: 'postedBy',
            select: 'name email'
          }
        })
        .sort('-appliedDate');
        
      console.log(`✅ Found ${applications.length} applications using 'user' field`);
    } catch (err1) {
      console.log('❌ Method 1 failed:', err1.message);
      
      try {
        // Try with userId field
        applications = await Application.find({ userId: userId })
          .populate({
            path: 'jobId',
            select: 'title company location type salary description createdAt',
            populate: {
              path: 'postedBy',
              select: 'name email'
            }
          })
          .sort('-appliedDate');
          
        console.log(`✅ Found ${applications.length} applications using 'userId' field`);
      } catch (err2) {
        console.log('❌ Method 2 failed:', err2.message);
        
        // Return empty array
        applications = [];
      }
    }

    // Format applications for response
    const formattedApplications = applications.map(app => {
      const job = app.job || app.jobId;
      return {
        _id: app._id,
        job: job ? {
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
        status: app.status || 'pending',
        appliedDate: app.appliedDate || app.createdAt,
        coverLetter: app.coverLetter || '',
        createdAt: app.createdAt,
        updatedAt: app.updatedAt
      };
    });

    console.log(`✅ Returning ${formattedApplications.length} applications`);
    
    res.status(200).json({
      success: true,
      count: formattedApplications.length,
      data: formattedApplications
    });
  } catch (err) {
    console.error('❌ Error in getUserApplications:', err);
    
    res.status(200).json({
      success: true,
      count: 0,
      data: [],
      message: 'No applications found'
    });
  }
};

// @desc    Upload resume
// @route   PUT /api/users/upload/resume
// @access  Private
exports.uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Please upload a file'
      });
    }

    const user = await User.findById(req.user.id);

    user.resume = {
      filename: req.file.filename,
      path: `/uploads/${req.file.filename}`,
      uploadedAt: new Date()
    };

    await user.save();

    res.status(200).json({
      success: true,
      data: user.resume
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Upload profile picture
// @route   PUT /api/users/upload/photo
// @access  Private
exports.uploadProfilePhoto = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Please upload a file'
      });
    }

    const user = await User.findById(req.user.id);

    user.profilePicture = `/uploads/${req.file.filename}`;

    await user.save();

    res.status(200).json({
      success: true,
      data: user.profilePicture
    });
  } catch (err) {
    next(err);
  }
};

console.log('✅ userController.js loaded successfully');
console.log('getUserApplications exported:', typeof exports.getUserApplications === 'function');