'use strict';

const express = require('express');

const { protect } = require('../middleware/auth');
const {
  updateComment,
  deleteComment,
  toggleCommentUpvote,
  reportComment,
} = require('../controllers/commentController');

const router = express.Router();

router.put('/:id', protect, updateComment);
router.delete('/:id', protect, deleteComment);
router.put('/:id/upvote', protect, toggleCommentUpvote);
router.post('/:id/report', protect, reportComment);

module.exports = router;
