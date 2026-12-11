'use strict';

const express = require('express');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const { upload } = require('../middleware/upload');
const {
  setupProfile,
  updateProfile,
  changePassword,
  getUserById,
  getStudentPartners,
  getConnections,
  getPendingRequests,
  sendConnectionRequest,
  respondToConnection,
  searchUsers,
} = require('../controllers/userController');

const router = express.Router();

// ─── Admin ────────────────────────────────────────────────────────────────────
// GET /api/users?search=&role=&page=&limit=
router.get('/', protect, authorize('admin'), searchUsers);

// ─── Student partner discovery ────────────────────────────────────────────────
// GET /api/users/partners?department=&year=&subject=&interest=&search=&page=&limit=
router.get('/partners', protect, getStudentPartners);

// ─── Connections ──────────────────────────────────────────────────────────────
// GET /api/users/connections
router.get('/connections', protect, getConnections);

// GET /api/users/connections/pending
router.get('/connections/pending', protect, getPendingRequests);

// POST /api/users/connections/:userId  — send a connection request
router.post('/connections/:userId', protect, sendConnectionRequest);

// PUT /api/users/connections/:connectionId  — accept or reject a request
router.put('/connections/:connectionId', protect, respondToConnection);

// ─── Profile ──────────────────────────────────────────────────────────────────
// POST /api/users/profile/setup
router.post('/profile/setup', protect, upload.single('profilePicture'), setupProfile);

// PUT /api/users/profile
router.put('/profile', protect, upload.single('profilePicture'), updateProfile);

// PUT /api/users/change-password
router.put('/change-password', protect, changePassword);

// ─── Public user lookup (must come after specific paths) ──────────────────────
// GET /api/users/:id
router.get('/:id', protect, getUserById);

module.exports = router;
