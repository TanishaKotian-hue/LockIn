const mongoose = require('mongoose');

const GroupSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Group name is required'] },
    description: { type: String },
    category: { type: String, required: [true, 'Category is required'] },
    tags: [{ type: String }],
    semester: { type: String },
    coverImage: { type: String, default: '' },
    type: {
      type: String,
      enum: ['Public', 'Private'],
      default: 'Public',
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        role: {
          type: String,
          enum: ['member', 'admin'],
          default: 'member',
        },
      },
    ],
    announcements: [
      {
        text: { type: String },
        createdAt: { type: Date, default: Date.now },
        pinnedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Group', GroupSchema);
