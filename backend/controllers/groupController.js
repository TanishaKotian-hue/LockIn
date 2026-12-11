'use strict';

const path = require('path');
const fs = require('fs');

const Group = require('../models/Group');
const GroupJoinRequest = require('../models/GroupJoinRequest');
const Material = require('../models/Material');
const Notification = require('../models/Notification');

// ─── helpers ────────────────────────────────────────────────────────────────

/**
 * Return the member sub-document for `userId` in `group.members`, or null.
 */
function findMember(group, userId) {
  return group.members.find((m) => m.user.toString() === userId.toString()) || null;
}

/**
 * Build a Notification document and save it without throwing on error.
 */
async function createNotification({ recipient, type, message, link }) {
  try {
    await Notification.create({ recipient, type, message, link });
  } catch (err) {
    console.error('[createNotification]', err.message);
  }
}

// ─── controllers ────────────────────────────────────────────────────────────

/**
 * POST /api/groups
 * Auth required. Creates a new group. Handles optional cover image upload.
 */
const createGroup = async (req, res, next) => {
  try {
    const { name, description, category, tags, semester, type } = req.body;

    const coverImage = req.file ? `/uploads/${req.file.filename}` : '';

    // Parse tags if sent as a JSON string (multipart form)
    let parsedTags = tags;
    if (typeof tags === 'string') {
      try {
        parsedTags = JSON.parse(tags);
      } catch {
        parsedTags = tags.split(',').map((t) => t.trim()).filter(Boolean);
      }
    }

    const group = await Group.create({
      name,
      description,
      category,
      tags: parsedTags || [],
      semester,
      type: type || 'Public',
      coverImage,
      creator: req.user._id,
      members: [{ user: req.user._id, role: 'admin' }],
    });

    const populated = await Group.findById(group._id)
      .populate('creator', 'name profilePicture')
      .populate('members.user', 'name profilePicture course');

    return res.status(201).json({ success: true, group: populated });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/groups?search=&category=&page=&limit=
 */
const getGroups = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, parseInt(req.query.limit, 10) || 12);
    const skip = (page - 1) * limit;

    const filter = {};

    if (req.query.search && req.query.search.trim()) {
      filter.$or = [
        { name: { $regex: req.query.search.trim(), $options: 'i' } },
        { description: { $regex: req.query.search.trim(), $options: 'i' } },
      ];
    }

    if (req.query.category && req.query.category.trim()) {
      filter.category = req.query.category.trim();
    }

    const [groups, total] = await Promise.all([
      Group.find(filter)
        .populate('creator', 'name profilePicture')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Group.countDocuments(filter),
    ]);

    const userId = req.user._id.toString();
    const enriched = groups.map((g) => {
      const obj = g.toObject();
      obj.isJoined = g.members.some((m) => m.user.toString() === userId);
      return obj;
    });

    return res.status(200).json({
      success: true,
      groups: enriched,
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/groups/:id
 */
const getGroupById = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('creator', 'name profilePicture')
      .populate('members.user', 'name profilePicture course');

    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    const userId = req.user._id.toString();
    const memberEntry = findMember(group, userId);

    const obj = group.toObject();
    obj.isMember = !!memberEntry;
    obj.isAdmin = !!(memberEntry && memberEntry.role === 'admin');

    return res.status(200).json({ success: true, group: obj });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/groups/:id
 * Only a group admin can update.
 */
const updateGroup = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    const memberEntry = findMember(group, req.user._id);
    if (!memberEntry || memberEntry.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only a group admin can update this group' });
    }

    const allowedFields = ['name', 'description', 'category', 'tags', 'semester', 'type'];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (field === 'tags' && typeof req.body[field] === 'string') {
          try {
            group[field] = JSON.parse(req.body[field]);
          } catch {
            group[field] = req.body[field].split(',').map((t) => t.trim()).filter(Boolean);
          }
        } else {
          group[field] = req.body[field];
        }
      }
    });

    if (req.file) {
      group.coverImage = `/uploads/${req.file.filename}`;
    }

    await group.save();

    const updated = await Group.findById(group._id)
      .populate('creator', 'name profilePicture')
      .populate('members.user', 'name profilePicture course');

    return res.status(200).json({ success: true, group: updated });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/groups/:id
 * Group admin OR platform admin (req.user.role === 'admin').
 */
const deleteGroup = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    const memberEntry = findMember(group, req.user._id);
    const isPlatformAdmin = req.user.role === 'admin';
    const isGroupAdmin = !!(memberEntry && memberEntry.role === 'admin');

    if (!isPlatformAdmin && !isGroupAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this group' });
    }

    // Remove related data
    await Promise.all([
      Material.deleteMany({ group: group._id }),
      GroupJoinRequest.deleteMany({ group: group._id }),
      // If Post / Task models exist they can be imported and cleared similarly.
      // Post.deleteMany({ group: group._id }),
      // Task.deleteMany({ group: group._id }),
    ]);

    await Group.findByIdAndDelete(group._id);

    return res.status(200).json({ success: true, message: 'Group deleted successfully' });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/groups/:id/join
 */
const joinGroup = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    const userId = req.user._id;
    const alreadyMember = findMember(group, userId);
    if (alreadyMember) {
      return res.status(400).json({ success: false, message: 'You are already a member of this group' });
    }

    if (group.type === 'Public') {
      group.members.push({ user: userId, role: 'member' });
      await group.save();

      // Notify group creator
      await createNotification({
        recipient: group.creator,
        type: 'group_join',
        message: `${req.user.name} joined your group "${group.name}"`,
        link: `/groups/${group._id}`,
      });

      return res.status(200).json({ success: true, message: 'Joined group successfully' });
    }

    // Private group – create join request
    const existing = await GroupJoinRequest.findOne({ group: group._id, requester: userId, status: 'pending' });
    if (existing) {
      return res.status(400).json({ success: false, message: 'You already have a pending join request for this group' });
    }

    const joinRequest = await GroupJoinRequest.create({ group: group._id, requester: userId });

    // Notify group admin(s)
    const adminMembers = group.members.filter((m) => m.role === 'admin');
    await Promise.all(
      adminMembers.map((m) =>
        createNotification({
          recipient: m.user,
          type: 'group_join_request',
          message: `${req.user.name} requested to join your group "${group.name}"`,
          link: `/groups/${group._id}/join-requests`,
        })
      )
    );

    return res.status(200).json({ success: true, message: 'Join request sent', joinRequest });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/groups/:id/leave
 */
const leaveGroup = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    const userId = req.user._id.toString();
    const memberEntry = findMember(group, userId);
    if (!memberEntry) {
      return res.status(400).json({ success: false, message: 'You are not a member of this group' });
    }

    // Guard: last admin cannot leave
    if (memberEntry.role === 'admin') {
      const adminCount = group.members.filter((m) => m.role === 'admin').length;
      if (adminCount === 1) {
        return res.status(400).json({
          success: false,
          message: 'You are the only admin. Transfer admin role to another member before leaving.',
        });
      }
    }

    group.members = group.members.filter((m) => m.user.toString() !== userId);
    await group.save();

    return res.status(200).json({ success: true, message: 'Left group successfully' });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/groups/:id/join-requests
 * Group admin only.
 */
const getJoinRequests = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    const memberEntry = findMember(group, req.user._id);
    if (!memberEntry || memberEntry.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only a group admin can view join requests' });
    }

    const requests = await GroupJoinRequest.find({ group: group._id, status: 'pending' })
      .populate('requester', 'name profilePicture course')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, requests });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/groups/:id/join-requests/:requestId
 * Group admin. Body: { status: 'approved' | 'rejected' }
 */
const respondToJoinRequest = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    const memberEntry = findMember(group, req.user._id);
    if (!memberEntry || memberEntry.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only a group admin can respond to join requests' });
    }

    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be "approved" or "rejected"' });
    }

    const joinRequest = await GroupJoinRequest.findById(req.params.requestId);
    if (!joinRequest || joinRequest.group.toString() !== group._id.toString()) {
      return res.status(404).json({ success: false, message: 'Join request not found' });
    }
    if (joinRequest.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'This request has already been responded to' });
    }

    joinRequest.status = status;
    await joinRequest.save();

    if (status === 'approved') {
      const alreadyMember = findMember(group, joinRequest.requester);
      if (!alreadyMember) {
        group.members.push({ user: joinRequest.requester, role: 'member' });
        await group.save();
      }

      await createNotification({
        recipient: joinRequest.requester,
        type: 'group_join_approved',
        message: `Your request to join "${group.name}" has been approved!`,
        link: `/groups/${group._id}`,
      });
    } else {
      await createNotification({
        recipient: joinRequest.requester,
        type: 'group_join_rejected',
        message: `Your request to join "${group.name}" was declined.`,
        link: `/groups`,
      });
    }

    return res.status(200).json({ success: true, message: `Join request ${status}`, joinRequest });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/groups/:id/members/:userId
 * Group admin removes a member.
 */
const removeMember = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    const memberEntry = findMember(group, req.user._id);
    if (!memberEntry || memberEntry.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only a group admin can remove members' });
    }

    const targetId = req.params.userId;

    // Cannot remove yourself through this endpoint
    if (targetId === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Use the leave endpoint to remove yourself' });
    }

    const targetEntry = findMember(group, targetId);
    if (!targetEntry) {
      return res.status(404).json({ success: false, message: 'User is not a member of this group' });
    }

    group.members = group.members.filter((m) => m.user.toString() !== targetId);
    await group.save();

    await createNotification({
      recipient: targetId,
      type: 'group_removed',
      message: `You have been removed from the group "${group.name}"`,
      link: `/groups`,
    });

    return res.status(200).json({ success: true, message: 'Member removed successfully' });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/groups/:id/members
 */
const getGroupMembers = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id).populate('members.user', 'name profilePicture course');
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    return res.status(200).json({ success: true, members: group.members });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/groups/:id/announcements
 * Group admin only. Creates an announcement and notifies all members.
 */
const createAnnouncement = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found' });
    }

    const memberEntry = findMember(group, req.user._id);
    if (!memberEntry || memberEntry.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only a group admin can post announcements' });
    }

    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Announcement text is required' });
    }

    const announcement = { text: text.trim(), pinnedBy: req.user._id, createdAt: new Date() };
    group.announcements.push(announcement);
    await group.save();

    // Notify all members (excluding the admin who posted)
    const adminId = req.user._id.toString();
    const notifyTargets = group.members
      .filter((m) => m.user.toString() !== adminId)
      .map((m) =>
        createNotification({
          recipient: m.user,
          type: 'group_announcement',
          message: `New announcement in "${group.name}": ${text.trim().substring(0, 80)}`,
          link: `/groups/${group._id}`,
        })
      );

    await Promise.all(notifyTargets);

    return res.status(201).json({
      success: true,
      message: 'Announcement posted',
      announcement: group.announcements[group.announcements.length - 1],
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/groups/my
 * Returns groups where the authenticated user is a member.
 */
const getMyGroups = async (req, res, next) => {
  try {
    const groups = await Group.find({ 'members.user': req.user._id })
      .populate('creator', 'name profilePicture')
      .sort({ createdAt: -1 });

    const userId = req.user._id.toString();
    const enriched = groups.map((g) => {
      const obj = g.toObject();
      const memberEntry = findMember(g, userId);
      obj.isAdmin = !!(memberEntry && memberEntry.role === 'admin');
      return obj;
    });

    return res.status(200).json({ success: true, groups: enriched });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createGroup,
  getGroups,
  getGroupById,
  updateGroup,
  deleteGroup,
  joinGroup,
  leaveGroup,
  getJoinRequests,
  respondToJoinRequest,
  removeMember,
  getGroupMembers,
  createAnnouncement,
  getMyGroups,
};
