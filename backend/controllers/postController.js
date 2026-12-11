'use strict';

const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Group = require('../models/Group');
const Notification = require('../models/Notification');
const Report = require('../models/Report');

// ─── helpers ────────────────────────────────────────────────────────────────

function normalizeSubjects(subject) {
  if (Array.isArray(subject)) {
    return subject.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof subject === 'string' && subject.trim()) {
    return [subject.trim()];
  }
  return [];
}

function formatPost(post, userId) {
  const obj = post.toObject();
  obj.isUpvoted = Array.isArray(post.upvotes)
    ? post.upvotes.some((id) => id.toString() === userId)
    : false;
  return obj;
}

// ─── controllers ────────────────────────────────────────────────────────────

/**
 * POST /api/posts
 * Create a new post (optional group membership check).
 */
const createPost = async (req, res, next) => {
  try {
    const { title, description, subject, group } = req.body;

    if (group) {
      const grp = await Group.findById(group);
      if (!grp) {
        return res.status(404).json({ success: false, message: 'Group not found' });
      }
      const isMember = grp.members.some((m) => m.user.toString() === req.user._id.toString());
      if (!isMember) {
        return res.status(403).json({
          success: false,
          message: 'You must be a member of the group to post there',
        });
      }
    }

    const post = await Post.create({
      title,
      description,
      subject: normalizeSubjects(subject),
      group: group || undefined,
      author: req.user._id,
    });

    const populated = await Post.findById(post._id)
      .populate('author', 'name profilePicture course')
      .populate('group', 'name');

    return res.status(201).json({
      success: true,
      post: formatPost(populated, req.user._id.toString()),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/posts?search=&subject=&group=&sort=newest|upvoted&page=&limit=
 */
const getPosts = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, parseInt(req.query.limit, 10) || 10);
    const skip = (page - 1) * limit;

    const filter = {};

    if (req.query.search && req.query.search.trim()) {
      const re = { $regex: req.query.search.trim(), $options: 'i' };
      filter.$or = [{ title: re }, { description: re }];
    }

    if (req.query.subject && req.query.subject.trim()) {
      filter.subject = { $regex: req.query.subject.trim(), $options: 'i' };
    }

    if (req.query.group) {
      filter.group = req.query.group;
    }

    if (req.query.author) {
      filter.author = req.query.author;
    }

    const sortOption =
      req.query.sort === 'upvoted' ? { upvoteCount: -1, createdAt: -1 } : { createdAt: -1 };

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .populate('author', 'name profilePicture course')
        .populate('group', 'name')
        .sort(sortOption)
        .skip(skip)
        .limit(limit),
      Post.countDocuments(filter),
    ]);

    const userId = req.user._id.toString();
    const enriched = posts.map((p) => formatPost(p, userId));

    return res.status(200).json({
      success: true,
      posts: enriched,
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/posts/:id
 */
const getPostById = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'name profilePicture course')
      .populate('group', 'name');

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    return res.status(200).json({
      success: true,
      post: formatPost(post, req.user._id.toString()),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/posts/:id
 * Only author.
 */
const updatePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the author can edit this post' });
    }

    const { title, description, subject } = req.body;
    if (title !== undefined) post.title = title;
    if (description !== undefined) post.description = description;
    if (subject !== undefined) post.subject = normalizeSubjects(subject);
    post.isEdited = true;

    await post.save();

    const populated = await Post.findById(post._id)
      .populate('author', 'name profilePicture course')
      .populate('group', 'name');

    return res.status(200).json({
      success: true,
      post: formatPost(populated, req.user._id.toString()),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/posts/:id
 * Only author, platform admin, or group admin.
 */
const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const userId = req.user._id.toString();
    const isAuthor = post.author.toString() === userId;
    const isPlatformAdmin = req.user.role === 'admin';

    let isGroupAdmin = false;
    if (post.group) {
      const grp = await Group.findById(post.group);
      if (grp) {
        isGroupAdmin =
          grp.creator.toString() === userId ||
          grp.members.some((m) => m.user.toString() === userId && m.role === 'admin');
      }
    }

    if (!isAuthor && !isPlatformAdmin && !isGroupAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this post' });
    }

    await Comment.deleteMany({ post: post._id });
    await post.deleteOne();

    return res.status(200).json({ success: true, message: 'Post deleted' });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/posts/:id/upvote
 */
const toggleUpvote = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const userId = req.user._id;
    const idx = post.upvotes.findIndex((id) => id.toString() === userId.toString());

    let isUpvoted;
    if (idx === -1) {
      post.upvotes.push(userId);
      isUpvoted = true;
    } else {
      post.upvotes.splice(idx, 1);
      isUpvoted = false;
    }
    post.upvoteCount = post.upvotes.length;
    await post.save();

    if (isUpvoted && post.author.toString() !== userId.toString()) {
      await Notification.create({
        recipient: post.author,
        type: 'upvote',
        message: `${req.user.name} upvoted your post "${post.title}"`,
        link: `/discussions/${post._id}`,
      });
    }

    return res.status(200).json({
      success: true,
      isUpvoted,
      upvoteCount: post.upvoteCount,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/posts/:id/report
 */
const reportPost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const { reason } = req.body;
    if (!reason || !reason.trim()) {
      return res.status(400).json({ success: false, message: 'Reason is required' });
    }

    const report = await Report.create({
      targetType: 'post',
      targetId: req.params.id,
      reporter: req.user._id,
      reason: reason.trim(),
    });

    return res.status(201).json({ success: true, report, message: 'Post reported' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createPost,
  getPosts,
  getPostById,
  updatePost,
  deletePost,
  toggleUpvote,
  reportPost,
};
