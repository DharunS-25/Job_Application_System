const express = require('express');
const {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  uploadResume,
  uploadProfilePhoto,
  getUserApplications  // IMPORTANT: Add this import
} = require('../controllers/userController');

const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// All routes are protected
router.use(protect);

// Admin only routes
router.get('/', authorize('admin'), getUsers);
router.delete('/:id', authorize('admin'), deleteUser);

// User routes
router.get('/:id', getUser);
router.put('/:id', updateUser);
router.get('/:id/applications', getUserApplications);  // IMPORTANT: Use the imported function

// File upload routes
router.put('/upload/resume', upload.single('resume'), uploadResume);
router.put('/upload/photo', upload.single('photo'), uploadProfilePhoto);

module.exports = router;