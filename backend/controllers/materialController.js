'use strict';

const path = require('path');
const fs = require('fs');

const Material = require('../models/Material');
const Group = require('../models/Group');
const Report = require('../models/Report');

// ─── helpers ────────────────────────────────────────────────────────────────

/**
 * Derive a human-friendly fileType label from a mimetype / file extension.
 */
function resolveFileType(mimetype, originalname) {
  const ext = path.extname(originalname || '').toLowerCase();
  const mimeMap = {
    'application/pdf': 'pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
    'image/png': 'image',
    'image/jpg': 'image',
    'image/jpeg': 'image',
  };
  if (mimeMap[mimetype]) return mimeMap[mimetype];
  const extMap = { '.pdf': 'pdf', '.docx': 'docx', '.pptx': 'pptx', '.png': 'image', '.jpg': 'image', '.jpeg': 'image' };
  return extMap[ext] || 'other';
}

// ─── controllers ────────────────────────────────────────────────────────────

/**
 * POST /api/materials
 * File required. Uploads a material.
 */
const uploadMaterial = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'File is required' });
    }

    const { title, subject, description, group } = req.body;

    // If a group is specified, verify the uploader is a member
    if (group) {
      const grp = await Group.findById(group);
      if (!grp) {
        return res.status(404).json({ success: false, message: 'Group not found' });
      }
      const isMember = grp.members.some((m) => m.user.toString() === req.user._id.toString());
      if (!isMember) {
        return res.status(403).json({ success: false, message: 'You must be a member of the group to upload materials there' });
      }
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    const fileType = resolveFileType(req.file.mimetype, req.file.originalname);

    const material = await Material.create({
      title,
      subject,
      description,
      fileUrl,
      fileType,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      uploader: req.user._id,
      group: group || undefined,
    });

    const populated = await Material.findById(material._id).populate('uploader', 'name profilePicture course');

    return res.status(201).json({ success: true, material: populated });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/materials?search=&subject=&fileType=&group=&sort=newest|helpful&page=&limit=
 */
const getMaterials = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, parseInt(req.query.limit, 10) || 12);
    const skip = (page - 1) * limit;

    const filter = {};

    // Group filter + membership check
    if (req.query.group) {
      const grp = await Group.findById(req.query.group);
      if (!grp) {
        return res.status(404).json({ success: false, message: 'Group not found' });
      }
      const isMember = grp.members.some((m) => m.user.toString() === req.user._id.toString());
      if (!isMember) {
        return res.status(403).json({ success: false, message: 'You must be a member of the group to view its materials' });
      }
      filter.group = req.query.group;
    }

    // Text search (uses $regex; text index is also available on the model)
    if (req.query.search && req.query.search.trim()) {
      const re = { $regex: req.query.search.trim(), $options: 'i' };
      filter.$or = [{ title: re }, { subject: re }, { description: re }];
    }

    if (req.query.subject && req.query.subject.trim()) {
      filter.subject = { $regex: req.query.subject.trim(), $options: 'i' };
    }

    if (req.query.fileType && req.query.fileType.trim()) {
      filter.fileType = req.query.fileType.trim();
    }

    // Sort
    const sortField = req.query.sort === 'helpful' ? { helpfulCount: -1 } : { createdAt: -1 };

    const [materials, total] = await Promise.all([
      Material.find(filter)
        .populate('uploader', 'name profilePicture course')
        .sort(sortField)
        .skip(skip)
        .limit(limit),
      Material.countDocuments(filter),
    ]);

    const userId = req.user._id.toString();
    const enriched = materials.map((m) => {
      const obj = m.toObject();
      obj.isHelpful = m.helpfulBy.some((id) => id.toString() === userId);
      return obj;
    });

    return res.status(200).json({
      success: true,
      materials: enriched,
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/materials/:id
 */
const getMaterialById = async (req, res, next) => {
  try {
    const material = await Material.findById(req.params.id).populate('uploader', 'name profilePicture course');
    if (!material) {
      return res.status(404).json({ success: false, message: 'Material not found' });
    }

    const obj = material.toObject();
    obj.isHelpful = material.helpfulBy.some((id) => id.toString() === req.user._id.toString());

    return res.status(200).json({ success: true, material: obj });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/materials/:id/helpful
 * Toggle the authenticated user's "helpful" vote.
 */
const toggleHelpful = async (req, res, next) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) {
      return res.status(404).json({ success: false, message: 'Material not found' });
    }

    const userId = req.user._id;
    const idx = material.helpfulBy.findIndex((id) => id.toString() === userId.toString());

    let isHelpful;
    if (idx === -1) {
      // Add vote
      material.helpfulBy.push(userId);
      material.helpfulCount = material.helpfulBy.length;
      isHelpful = true;
    } else {
      // Remove vote
      material.helpfulBy.splice(idx, 1);
      material.helpfulCount = material.helpfulBy.length;
      isHelpful = false;
    }

    await material.save();

    return res.status(200).json({
      success: true,
      isHelpful,
      helpfulCount: material.helpfulCount,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/materials/:id
 * Only uploader or platform admin.
 */
const deleteMaterial = async (req, res, next) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) {
      return res.status(404).json({ success: false, message: 'Material not found' });
    }

    const isOwner = material.uploader.toString() === req.user._id.toString();
    const isPlatformAdmin = req.user.role === 'admin';

    if (!isOwner && !isPlatformAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this material' });
    }

    // Remove physical file from uploads/
    const uploadsDir = path.join(__dirname, '..', 'uploads');
    const filename = path.basename(material.fileUrl);
    const filePath = path.join(uploadsDir, filename);

    fs.unlink(filePath, (err) => {
      if (err && err.code !== 'ENOENT') {
        console.error('[deleteMaterial] fs.unlink error:', err.message);
      }
    });

    await Material.findByIdAndDelete(material._id);

    return res.status(200).json({ success: true, message: 'Material deleted successfully' });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/materials/:id/report
 * Creates a Report with targetType 'material'.
 */
const reportMaterial = async (req, res, next) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) {
      return res.status(404).json({ success: false, message: 'Material not found' });
    }

    const { reason } = req.body;
    if (!reason || !reason.trim()) {
      return res.status(400).json({ success: false, message: 'Reason is required to submit a report' });
    }

    const report = await Report.create({
      reporter: req.user._id,
      targetType: 'material',
      targetId: material._id,
      reason: reason.trim(),
    });

    return res.status(201).json({ success: true, message: 'Report submitted', report });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  uploadMaterial,
  getMaterials,
  getMaterialById,
  toggleHelpful,
  deleteMaterial,
  reportMaterial,
};
