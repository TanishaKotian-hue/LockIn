const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Notification = require('../models/Notification');
const Connection = require('../models/Connection');
const Group = require('../models/Group');
const { getIO, getOnlineUsers } = require('../sockets/index');

// ─────────────────────────────────────────────
// GET /api/messages/conversations
// ─────────────────────────────────────────────
const getConversations = asyncHandler(async (req, res, next) => {
  const userId = req.user._id;

  const conversations = await Conversation.find({ participants: userId })
    .populate('lastMessage')
    .populate('participants', 'name profilePicture')
    .populate('group', 'name coverImage')
    .sort({ lastMessageAt: -1 })
    .lean();

  // Attach unreadCount for each conversation
  const conversationsWithUnread = await Promise.all(
    conversations.map(async (conv) => {
      const unreadCount = await Message.countDocuments({
        conversation: conv._id,
        sender: { $ne: userId },
        readBy: { $nin: [userId] },
      });
      return { ...conv, unreadCount };
    })
  );

  res.status(200).json({
    success: true,
    data: conversationsWithUnread,
  });
});

// ─────────────────────────────────────────────
// POST /api/messages/conversations/:userId
// ─────────────────────────────────────────────
const getOrCreatePrivateConversation = asyncHandler(async (req, res, next) => {
  const currentUserId = req.user._id;
  const otherUserId = req.params.userId;

  if (currentUserId.toString() === otherUserId.toString()) {
    res.status(400);
    throw new Error('Cannot start a conversation with yourself');
  }

  // Verify connection
  const connection = await Connection.findOne({
    $or: [
      { requester: currentUserId, recipient: otherUserId },
      { requester: otherUserId, recipient: currentUserId },
    ],
    status: 'accepted',
  });

  if (!connection) {
    res.status(403);
    throw new Error('You must be connected to start a conversation');
  }

  // Find existing or create new private conversation
  let conversation = await Conversation.findOne({
    type: 'private',
    participants: { $all: [currentUserId, otherUserId], $size: 2 },
  })
    .populate('lastMessage')
    .populate('participants', 'name profilePicture');

  if (!conversation) {
    conversation = await Conversation.create({
      type: 'private',
      participants: [currentUserId, otherUserId],
    });
    conversation = await conversation
      .populate('participants', 'name profilePicture');
  }

  res.status(200).json({ success: true, data: conversation });
});

// ─────────────────────────────────────────────
// GET /api/messages/group/:groupId
// ─────────────────────────────────────────────
const getGroupConversation = asyncHandler(async (req, res, next) => {
  const userId = req.user._id;
  const { groupId } = req.params;

  // Verify user is a group member
  const group = await Group.findById(groupId);
  if (!group) {
    res.status(404);
    throw new Error('Group not found');
  }

  const isMember =
    group.members.some((m) => (m.user?._id || m.user || m).toString() === userId.toString()) ||
    group.creator.toString() === userId.toString();

  if (!isMember) {
    res.status(403);
    throw new Error('You are not a member of this group');
  }

  let conversation = await Conversation.findOne({ type: 'group', group: groupId })
    .populate('lastMessage')
    .populate('participants', 'name profilePicture');

  if (!conversation) {
    // Build participants from group members + creator
    const participantSet = new Set([
      group.creator.toString(),
      ...group.members.map((m) => (m.user?._id || m.user || m).toString()),
    ]);
    conversation = await Conversation.create({
      type: 'group',
      group: groupId,
      participants: Array.from(participantSet),
    });
    conversation = await conversation
      .populate('participants', 'name profilePicture');
  }

  res.status(200).json({ success: true, data: conversation });
});

// ─────────────────────────────────────────────
// GET /api/messages/:conversationId?page=&limit=20
// ─────────────────────────────────────────────
const getMessages = asyncHandler(async (req, res, next) => {
  const userId = req.user._id;
  const { conversationId } = req.params;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const conversation = await Conversation.findById(conversationId);
  if (!conversation) {
    res.status(404);
    throw new Error('Conversation not found');
  }

  const isParticipant = conversation.participants.some(
    (p) => p.toString() === userId.toString()
  );
  if (!isParticipant) {
    res.status(403);
    throw new Error('Access denied');
  }

  const total = await Message.countDocuments({ conversation: conversationId });
  const pages = Math.ceil(total / limit);

  const messages = await Message.find({ conversation: conversationId })
    .populate('sender', 'name profilePicture')
    .sort({ createdAt: 1 })
    .skip(skip)
    .limit(limit)
    .lean();

  // Mark all messages as read
  await Message.updateMany(
    {
      conversation: conversationId,
      sender: { $ne: userId },
      readBy: { $nin: [userId] },
    },
    { $addToSet: { readBy: userId } }
  );

  res.status(200).json({
    success: true,
    data: messages,
    page,
    pages,
    total,
  });
});

// ─────────────────────────────────────────────
// POST /api/messages/:conversationId
// ─────────────────────────────────────────────
const sendMessage = asyncHandler(async (req, res, next) => {
  const userId = req.user._id;
  const { conversationId } = req.params;
  const { content, type = 'text', fileUrl, fileName } = req.body;

  const conversation = await Conversation.findById(conversationId);
  if (!conversation) {
    res.status(404);
    throw new Error('Conversation not found');
  }

  const isParticipant = conversation.participants.some(
    (p) => p.toString() === userId.toString()
  );
  if (!isParticipant) {
    res.status(403);
    throw new Error('Access denied');
  }

  // Create message
  let message = await Message.create({
    conversation: conversationId,
    sender: userId,
    content,
    type,
    fileUrl,
    fileName,
    readBy: [userId],
  });

  message = await message.populate('sender', 'name profilePicture');

  // Update conversation
  await Conversation.findByIdAndUpdate(conversationId, {
    lastMessage: message._id,
    lastMessageAt: new Date(),
  });

  // Emit socket event to conversation room
  try {
    const io = getIO();
    io.to(`conv_${conversationId}`).emit('new_message', message);
  } catch (err) {
    console.error('[Socket] Failed to emit new_message:', err.message);
  }

  // Create notifications for other participants
  const otherParticipants = conversation.participants.filter(
    (p) => p.toString() !== userId.toString()
  );

  const notificationPromises = otherParticipants.map(async (participantId) => {
    const notif = await Notification.create({
      recipient: participantId,
      type: 'new_message',
      message: `${req.user.name} sent you a message`,
      link: `/messages/${conversationId}`,
    });
    try {
      getIO().to(participantId.toString()).emit('new_notification', notif);
    } catch (_) {}
  });
  await Promise.all(notificationPromises);

  res.status(201).json({ success: true, data: message });
});

// ─────────────────────────────────────────────
// PUT /api/messages/:conversationId/read
// ─────────────────────────────────────────────
const markAsRead = asyncHandler(async (req, res, next) => {
  const userId = req.user._id;
  const { conversationId } = req.params;

  const conversation = await Conversation.findById(conversationId);
  if (!conversation) {
    res.status(404);
    throw new Error('Conversation not found');
  }

  const isParticipant = conversation.participants.some(
    (p) => p.toString() === userId.toString()
  );
  if (!isParticipant) {
    res.status(403);
    throw new Error('Access denied');
  }

  const result = await Message.updateMany(
    {
      conversation: conversationId,
      sender: { $ne: userId },
      readBy: { $nin: [userId] },
    },
    { $addToSet: { readBy: userId } }
  );

  res.status(200).json({
    success: true,
    message: 'Messages marked as read',
    modifiedCount: result.modifiedCount,
  });
});

module.exports = {
  getConversations,
  getOrCreatePrivateConversation,
  getGroupConversation,
  getMessages,
  sendMessage,
  markAsRead,
};
