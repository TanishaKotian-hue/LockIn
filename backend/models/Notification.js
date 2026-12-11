const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: { type: String, required: [true, 'Notification type is required'] },
    message: { type: String, required: [true, 'Message is required'] },
    link: { type: String },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Index for fast unread notification lookups per user
NotificationSchema.index({ recipient: 1, isRead: 1 });

module.exports = mongoose.model('Notification', NotificationSchema);
