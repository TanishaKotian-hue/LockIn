'use strict';

const express = require('express');
const { body } = require('express-validator');

const { protect } = require('../middleware/auth');
const { runValidation } = require('../middleware/validate');
const {
  createPost,
  getPosts,
  getPostById,
  updatePost,
  deletePost,
  toggleUpvote,
  reportPost,
} = require('../controllers/postController');
const { createComment, getComments } = require('../controllers/commentController');

const router = express.Router();

router.get('/', protect, getPosts);
router.post(
  '/',
  protect,
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
  ],
  runValidation,
  createPost
);

router.get('/:id', protect, getPostById);
router.put('/:id', protect, updatePost);
router.delete('/:id', protect, deletePost);
router.put('/:id/upvote', protect, toggleUpvote);
router.post('/:id/report', protect, reportPost);

// Nested comment routes
router.get('/:postId/comments', protect, getComments);
router.post(
  '/:postId/comments',
  protect,
  [body('content').trim().notEmpty().withMessage('Content is required')],
  runValidation,
  createComment
);

module.exports = router;
