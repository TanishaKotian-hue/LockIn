'use strict';

const express = require('express');
const { body } = require('express-validator');

const { protect } = require('../middleware/auth');
const { runValidation } = require('../middleware/validate');
const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getCalendarTasks,
  getTaskStats,
} = require('../controllers/taskController');

const router = express.Router();

router.get('/calendar', protect, getCalendarTasks);
router.get('/stats', protect, getTaskStats);

router.get('/', protect, getTasks);
router.post(
  '/',
  protect,
  [body('title').trim().notEmpty().withMessage('Title is required')],
  runValidation,
  createTask
);

router.get('/:id', protect, getTaskById);
router.put('/:id', protect, updateTask);
router.delete('/:id', protect, deleteTask);

module.exports = router;
