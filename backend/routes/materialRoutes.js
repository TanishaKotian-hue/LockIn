'use strict';

const express = require('express');
const { body } = require('express-validator');

const { protect } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const { runValidation } = require('../middleware/validate');

const {
  uploadMaterial,
  getMaterials,
  getMaterialById,
  toggleHelpful,
  deleteMaterial,
  reportMaterial,
} = require('../controllers/materialController');

const router = express.Router();

// ─── Validation rules ───────────────────────────────────────────────────────

const uploadMaterialValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('subject').trim().notEmpty().withMessage('Subject is required'),
];

const reportValidation = [
  body('reason').trim().notEmpty().withMessage('Reason is required'),
];

// ─── Routes ─────────────────────────────────────────────────────────────────

// GET  /api/materials         → list / search materials
router.get('/', protect, getMaterials);

// POST /api/materials         → upload a material (file required)
router.post(
  '/',
  protect,
  upload.single('file'),
  uploadMaterialValidation,
  runValidation,
  uploadMaterial
);

// GET  /api/materials/:id     → get single material
router.get('/:id', protect, getMaterialById);

// PUT  /api/materials/:id/helpful  → toggle helpful vote
router.put('/:id/helpful', protect, toggleHelpful);

// DELETE /api/materials/:id   → delete material (uploader or platform admin)
router.delete('/:id', protect, deleteMaterial);

// POST /api/materials/:id/report  → report material
router.post('/:id/report', protect, reportValidation, runValidation, reportMaterial);

module.exports = router;
