const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const {
  getStats,
  getUsers,
  blockUser,
  deleteUser,
  getGroups,
  deleteGroup,
  getPosts,
  deletePost,
  getMaterials,
  deleteMaterial,
  getReports,
  resolveReport,
} = require('../controllers/adminController');

// All routes require authentication + admin role
const adminGuard = [protect, authorize('admin')];

router.get('/stats', adminGuard, getStats);

router.get('/users', adminGuard, getUsers);
router.put('/users/:id/block', adminGuard, blockUser);
router.delete('/users/:id', adminGuard, deleteUser);

router.get('/groups', adminGuard, getGroups);
router.delete('/groups/:id', adminGuard, deleteGroup);

router.get('/posts', adminGuard, getPosts);
router.delete('/posts/:id', adminGuard, deletePost);

router.get('/materials', adminGuard, getMaterials);
router.delete('/materials/:id', adminGuard, deleteMaterial);

router.get('/reports', adminGuard, getReports);
router.put('/reports/:id', adminGuard, resolveReport);

module.exports = router;
