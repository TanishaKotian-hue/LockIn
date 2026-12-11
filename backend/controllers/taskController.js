'use strict';

const Task = require('../models/Task');
const Group = require('../models/Group');
const Post = require('../models/Post');
const Material = require('../models/Material');

// ─── helpers ────────────────────────────────────────────────────────────────

function isOverdueTask(task) {
  return Boolean(task.deadline && new Date(task.deadline) < new Date() && task.status !== 'Completed');
}

function formatTask(task) {
  const obj = task.toObject();
  obj.isOverdue = isOverdueTask(task);
  return obj;
}

function computeStats(tasks) {
  let completed = 0;
  let pending = 0;
  let inProgress = 0;
  for (const t of tasks) {
    if (t.status === 'Completed') completed += 1;
    else if (t.status === 'In Progress') inProgress += 1;
    else pending += 1;
  }
  return { total: tasks.length, completed, pending, inProgress };
}

async function isUserGroupAdmin(groupId, userId) {
  if (!groupId) return false;
  const grp = await Group.findById(groupId);
  if (!grp) return false;
  return (
    grp.creator.toString() === userId ||
    grp.members.some((m) => m.user.toString() === userId && m.role === 'admin')
  );
}

// ─── controllers ────────────────────────────────────────────────────────────

/**
 * POST /api/tasks
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, deadline, priority, status, group, isGroupTask } = req.body;
    let assignedTo = Array.isArray(req.body.assignedTo) ? req.body.assignedTo : [];

    if (isGroupTask) {
      if (!group) {
        return res.status(400).json({ success: false, message: 'Group is required for a group task' });
      }
      const grp = await Group.findById(group);
      if (!grp) {
        return res.status(404).json({ success: false, message: 'Group not found' });
      }
      const userId = req.user._id.toString();
      const isAdmin =
        grp.creator.toString() === userId ||
        grp.members.some((m) => m.user.toString() === userId && m.role === 'admin');
      if (!isAdmin) {
        return res.status(403).json({
          success: false,
          message: 'Only group admins can create group tasks',
        });
      }
      assignedTo = grp.members.map((m) => m.user);
    }

    const task = await Task.create({
      title,
      description,
      deadline: deadline || undefined,
      priority,
      status,
      owner: req.user._id,
      group: group || undefined,
      assignedTo,
      isGroupTask: Boolean(isGroupTask),
    });

    const populated = await Task.findById(task._id)
      .populate('owner', 'name profilePicture')
      .populate('group', 'name')
      .populate('assignedTo', 'name profilePicture');

    return res.status(201).json({ success: true, task: formatTask(populated) });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/tasks?status=&priority=&group=&page=&limit=
 */
const getTasks = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, parseInt(req.query.limit, 10) || 20);

    const userScope = { $or: [{ owner: req.user._id }, { assignedTo: req.user._id }] };
    const filter = { ...userScope };

    if (req.query.status) filter.status = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;
    if (req.query.group) filter.group = req.query.group;

    const [matchingTasks, allUserTasks] = await Promise.all([
      Task.find(filter)
        .populate('owner', 'name profilePicture')
        .populate('group', 'name')
        .populate('assignedTo', 'name profilePicture'),
      Task.find(userScope).select('status'),
    ]);

    // Sort by deadline asc (nulls last), then createdAt desc
    matchingTasks.sort((a, b) => {
      if (a.deadline && b.deadline) {
        const diff = new Date(a.deadline) - new Date(b.deadline);
        if (diff !== 0) return diff;
      } else if (a.deadline) {
        return -1;
      } else if (b.deadline) {
        return 1;
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    const total = matchingTasks.length;
    const pages = Math.ceil(total / limit);
    const skip = (page - 1) * limit;
    const paginated = matchingTasks.slice(skip, skip + limit).map(formatTask);

    return res.status(200).json({
      success: true,
      tasks: paginated,
      total,
      page,
      pages,
      stats: computeStats(allUserTasks),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/tasks/:id
 */
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('owner', 'name profilePicture')
      .populate('group', 'name')
      .populate('assignedTo', 'name profilePicture');

    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const userId = req.user._id.toString();
    const isOwner = task.owner._id.toString() === userId;
    const isAssigned = task.assignedTo.some((u) => u._id.toString() === userId);
    const isGroupAdmin = await isUserGroupAdmin(task.group?._id, userId);

    if (!isOwner && !isAssigned && !isGroupAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this task' });
    }

    return res.status(200).json({ success: true, task: formatTask(task) });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/tasks/:id
 */
const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const userId = req.user._id.toString();
    const isOwner = task.owner.toString() === userId;
    const isAssigned = task.assignedTo.some((id) => id.toString() === userId);
    const isGroupAdmin = await isUserGroupAdmin(task.group, userId);

    if (!isOwner && !isAssigned && !isGroupAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this task' });
    }

    if (isOwner || isGroupAdmin) {
      const { title, description, deadline, priority, status, assignedTo } = req.body;
      if (title !== undefined) task.title = title;
      if (description !== undefined) task.description = description;
      if (deadline !== undefined) task.deadline = deadline;
      if (priority !== undefined) task.priority = priority;
      if (status !== undefined) task.status = status;
      if (assignedTo !== undefined) task.assignedTo = assignedTo;
    } else if (isAssigned) {
      if (req.body.status !== undefined) {
        task.status = req.body.status;
      }
    }

    await task.save();

    const populated = await Task.findById(task._id)
      .populate('owner', 'name profilePicture')
      .populate('group', 'name')
      .populate('assignedTo', 'name profilePicture');

    return res.status(200).json({ success: true, task: formatTask(populated) });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/tasks/:id
 */
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }

    const userId = req.user._id.toString();
    const isOwner = task.owner.toString() === userId;
    const isGroupAdmin = await isUserGroupAdmin(task.group, userId);

    if (!isOwner && !isGroupAdmin) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this task' });
    }

    await task.deleteOne();
    return res.status(200).json({ success: true, message: 'Task deleted' });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/tasks/calendar?month=&year=
 */
const getCalendarTasks = async (req, res, next) => {
  try {
    const filter = {
      $or: [{ owner: req.user._id }, { assignedTo: req.user._id }],
      deadline: { $ne: null },
    };

    if (req.query.month && req.query.year) {
      const month = parseInt(req.query.month, 10);
      const year = parseInt(req.query.year, 10);
      if (!Number.isNaN(month) && !Number.isNaN(year)) {
        const start = new Date(year, month - 1, 1);
        const end = new Date(year, month, 0, 23, 59, 59, 999);
        filter.deadline = { $gte: start, $lte: end };
      }
    }

    const tasks = await Task.find(filter).sort({ deadline: 1 });
    const formatted = tasks.map((t) => ({
      id: t._id,
      _id: t._id,
      title: t.title,
      start: t.deadline,
      end: t.deadline,
      priority: t.priority,
      status: t.status,
      description: t.description,
    }));

    return res.status(200).json({ success: true, tasks: formatted });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/tasks/stats
 */
const getTaskStats = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [tasks, postsCount, uploadsCount] = await Promise.all([
      Task.find({ $or: [{ owner: userId }, { assignedTo: userId }] }).select('status'),
      Post.countDocuments({ author: userId }),
      Material.countDocuments({ uploader: userId }),
    ]);

    const stats = computeStats(tasks);

    return res.status(200).json({
      success: true,
      ...stats,
      postsCount,
      uploadsCount,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getCalendarTasks,
  getTaskStats,
};
