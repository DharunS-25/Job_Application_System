const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  // Reference to the job (REQUIRED - this is the main field)
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: [true, 'Job reference is required'],
    index: true
  },
  
  // Reference to the user (REQUIRED)
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User reference is required'],
    index: true
  },
  
  // Application status
  status: {
    type: String,
    enum: {
      values: ['pending', 'reviewed', 'accepted', 'rejected'],
      message: 'Status must be: pending, reviewed, accepted, or rejected'
    },
    default: 'pending',
    index: true
  },
  
  // When the application was submitted
  appliedDate: {
    type: Date,
    default: Date.now,
    index: true
  },
  
  // Cover letter (optional)
  coverLetter: {
    type: String,
    maxlength: [5000, 'Cover letter cannot exceed 5000 characters'],
    default: ''
  },
  
  // Resume information (copied from user at time of application)
  resume: {
    filename: String,
    path: String,
    uploadedAt: Date,
    originalName: String,
    size: Number,
    mimetype: String
  },
  
  // Timeline of application events
  timeline: [{
    action: {
      type: String,
      enum: ['applied', 'viewed', 'shortlisted', 'interviewed', 'status_changed', 'offered', 'rejected', 'withdrawn']
    },
    date: {
      type: Date,
      default: Date.now
    },
    notes: String,
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    metadata: mongoose.Schema.Types.Mixed
  }],
  
  // Additional notes (for recruiter/admin use)
  notes: {
    type: String,
    maxlength: [2000, 'Notes cannot exceed 2000 characters']
  },
  
  // Rating (optional, for recruiter use)
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  
  // Feedback (optional, for recruiter use)
  feedback: {
    type: String,
    maxlength: [1000, 'Feedback cannot exceed 1000 characters']
  }
}, {
  timestamps: true,
  strictPopulate: false,  // Allow populating fields not explicitly defined
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound index to ensure one application per user per job
applicationSchema.index({ job: 1, user: 1 }, { unique: true });

// Index for text search on cover letter
applicationSchema.index({ coverLetter: 'text' });

// Index for status filtering with applied date
applicationSchema.index({ status: 1, appliedDate: -1 });

// Virtual for formatted applied date
applicationSchema.virtual('formattedDate').get(function() {
  return this.appliedDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

// Virtual for days since application
applicationSchema.virtual('daysSinceApplication').get(function() {
  const now = new Date();
  const applied = new Date(this.appliedDate);
  const diffTime = Math.abs(now - applied);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Method to update status with timeline tracking
applicationSchema.methods.updateStatus = function(newStatus, notes = '', performedBy = null) {
  const oldStatus = this.status;
  this.status = newStatus;
  
  if (!this.timeline) {
    this.timeline = [];
  }
  
  this.timeline.push({
    action: 'status_changed',
    date: new Date(),
    notes: `Status changed from ${oldStatus} to ${newStatus}. ${notes}`.trim(),
    performedBy: performedBy
  });
  
  return this.save();
};

// Method to add timeline event
applicationSchema.methods.addTimelineEvent = function(action, notes = '', performedBy = null, metadata = {}) {
  if (!this.timeline) {
    this.timeline = [];
  }
  
  this.timeline.push({
    action,
    date: new Date(),
    notes,
    performedBy,
    metadata
  });
  
  return this.save();
};

// Static method to get applications by user with populated job data
applicationSchema.statics.getByUser = function(userId, options = {}) {
  const { status, limit = 50, skip = 0, sort = '-appliedDate' } = options;
  
  let query = this.find({ user: userId });
  
  if (status) {
    query = query.where('status').equals(status);
  }
  
  return query
    .populate({
      path: 'job',
      select: 'title company location type salary description requirements postedBy createdAt',
      populate: {
        path: 'postedBy',
        select: 'name email profilePicture'
      }
    })
    .populate('user', 'name email profilePicture')
    .sort(sort)
    .limit(limit)
    .skip(skip)
    .lean();
};

// Static method to get applications by job with populated user data
applicationSchema.statics.getByJob = function(jobId, options = {}) {
  const { status, limit = 50, skip = 0, sort = '-appliedDate' } = options;
  
  let query = this.find({ job: jobId });
  
  if (status) {
    query = query.where('status').equals(status);
  }
  
  return query
    .populate('user', 'name email profilePicture skills resume education experience')
    .sort(sort)
    .limit(limit)
    .skip(skip)
    .lean();
};

// Static method to get application statistics by user
applicationSchema.statics.getStatsByUser = function(userId) {
  return this.aggregate([
    {
      $match: { user: mongoose.Types.ObjectId(userId) }
    },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        latestDate: { $max: '$appliedDate' }
      }
    },
    {
      $project: {
        status: '$_id',
        count: 1,
        latestDate: 1,
        _id: 0
      }
    }
  ]);
};

// Middleware to validate job exists before saving
applicationSchema.pre('save', async function(next) {
  if (this.isNew && this.job) {
    try {
      const Job = mongoose.model('Job');
      const jobExists = await Job.exists({ _id: this.job });
      
      if (!jobExists) {
        throw new Error('Referenced job does not exist');
      }
    } catch (error) {
      next(error);
    }
  }
  next();
});

const Application = mongoose.model('Application', applicationSchema);

module.exports = Application;