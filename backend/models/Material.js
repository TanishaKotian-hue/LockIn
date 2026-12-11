const mongoose = require('mongoose');

const MaterialSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'] },
    subject: { type: String, required: [true, 'Subject is required'] },
    description: { type: String },
    fileUrl: { type: String, required: [true, 'File URL is required'] },
    fileType: { type: String, required: [true, 'File type is required'] },
    fileName: { type: String },
    fileSize: { type: Number },
    uploader: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group',
    },
    helpfulCount: { type: Number, default: 0 },
    helpfulBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

// Text index for search
MaterialSchema.index({ title: 'text', subject: 'text', description: 'text' });

module.exports = mongoose.model('Material', MaterialSchema);
