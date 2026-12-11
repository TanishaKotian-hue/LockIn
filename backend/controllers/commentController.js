'use strict';

const Comment = require('../models/Comment');
const Post = require('../models/Post');
const Notification = require('../models/Notification');
const Report = require('../models/Report');

// ─── controllers ────────────────────────────────────────────────────────────

/**
 * POST /api/posts/:postId/comments
 */
const createComment = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const { content, parentComment } = req.body;

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    let parentDoc = null;
    if (parentComment) {
      parentDoc = await Comment.findById(parentComment);
      if (!parentDoc || parentDoc.post.toString() !== postId) {
        return res.status(404).json({ success: false, message: 'Parent comment not found' });
      }
    }

    const comment = await Comment.create({
      post: postId,
      author: req.user._id,
      content,
      parentComment: parentComment || null,
    });

    await Post.findByIdAndUpdate(postId, { $inc: { commentCount: 1 } });

    const userId = req.user._id.toString();
    if (parentDoc) {
      if (parentDoc.author.toString() !== userId) {
        await Notification.create({
          recipient: parentDoc.author,
          type: 'reply',
          message: `${req.user.name} replied to your comment on "${post.title}"`,
          link: `/discussions/${postId}`,
        });
      }
    } else if (post.author.toString() !== userId) {
      await Notification.create({
        recipient: post.author,
        type: 'comment',
        message: `${req.user.name} commented on your post "${post.title}"`,
        link: `/posts/${postId}`,
      });
    }

    const populated = await Comment.findById(comment._id).populate(
      'author',
      'name profilePicture course'
    );

    const obj = populated.toObject();
    obj.isUpvoted = false;
    obj.replies = [];

    return res.status(201).json({ success: true, comment: obj });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/posts/:postId/comments
 */
const getComments = async (req, res, next) => {
  try {
    const { postId } = req.params;
    const comments = await Comment.find({ post: postId })
      .populate('author', 'name profilePicture course')
      .sort({ createdAt: 1 });

    const userId = req.user._id.toString();
    const map = new Map();
    const nodes = comments.map((c) => {
      const obj = c.toObject();
      obj.isUpvoted = Array.isArray(c.upvotes)
        ? c.upvotes.some((id) => id.toString() === userId)
        : false;
      obj.replies = [];
      map.set(obj._id.toString(), obj);
      return obj;
    });

    const tree = [];
    for (const node of nodes) {
      if (node.parentComment) {
        const parent = map.get(node.parentComment.toString());
        if (parent) {
          parent.replies.push(node);
          continue;
        }
      }
      tree.push(node);
    }

    return res.status(200).json({ success: true, comments: tree });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/comments/:id
 * Only author.
 */
const updateComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the author can edit this comment' });
    }

    if (req.body.content !== undefined) {
      comment.content = req.body.content;
    }
    comment.isEdited = true;
    await comment.save();

    const populated = await Comment.findById(comment._id).populate(
      'author',
      'name profilePicture course'
    );
    const obj = populated.toObject();
    obj.isUpvoted = comment.upvotes.some((id) => id.toString() === req.user._id.toString());

    return res.status(200).json({ success: true, comment: obj });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/comments/:id
 * Only author or admin. Deletes comment and child replies.
 */
const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    const isAuthor = comment.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isAuthor && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this comment' });
    }

    // Collect this comment and all nested descendant replies
    const postComments = await Comment.find({ post: comment.post }).select('_id parentComment');
    const toDelete = new Set([comment._id.toString()]);
    let added = true;
    while (added) {
      added = false;
      for (const c of postComments) {
        const cid = c._id.toString();
        if (!toDelete.has(cid) && c.parentComment && toDelete.has(c.parentComment.toString())) {
          toDelete.add(cid);
          added = true;
        }
      }
    }

    await Comment.deleteMany({ _id: { $in: Array.from(toDelete) } });
    const remainingCount = await Comment.countDocuments({ post: comment.post });
    await Post.findByIdAndUpdate(comment.post, { commentCount: remainingCount });

    return res.status(200).json({ success: true, message: 'Comment deleted' });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/comments/:id/upvote
 */
const toggleCommentUpvote = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    const userId = req.user._id;
    const idx = comment.upvotes.findIndex((id) => id.toString() === userId.toString());

    let isUpvoted;
    if (idx === -1) {
      comment.upvotes.push(userId);
      isUpvoted = true;
    } else {
      comment.upvotes.splice(idx, 1);
      isUpvoted = false;
    }
    comment.upvoteCount = comment.upvotes.length;
    await comment.save();

    return res.status(200).json({
      success: true,
      isUpvoted,
      upvoteCount: comment.upvoteCount,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/comments/:id/report
 */
const reportComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    const { reason } = req.body;
    if (!reason || !reason.trim()) {
      return res.status(400).json({ success: false, message: 'Reason is required' });
    }

    const report = await Report.create({
      targetType: 'comment',
      targetId: req.params.id,
      reporter: req.user._id,
      reason: reason.trim(),
    });

    return res.status(201).json({ success: true, report, message: 'Comment reported' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createComment,
  getComments,
  updateComment,
  deleteComment,
  toggleCommentUpvote,
  reportComment,
};
