const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const User = require('../models/User');
const Group = require('../models/Group');
const Post = require('../models/Post');
const Material = require('../models/Material');
const Report = require('../models/Report');
const Comment = require('../models/Comment');

// ─────────────────────────────────────────────
// Helper: aggregate growth data
// ─────────────────────────────────────────────
const getMonthlyGrowth = async (Model, months = 6) => {
  const results = [];
  const now = new Date();
  for (let i = months - 1; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);
    const count = await Model.countDocuments({ createdAt: { $gte: start, $lte: end } });
    results.push({
      month: start.toLocaleString('default', { month: 'short', year: 'numeric' }),
      count,
    });
  }
  return results;
};

const getDailyPostCounts = async (days = 7) => {
  const results = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const start = new Date(now);
    start.setDate(now.getDate() - i);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setHours(23, 59, 59, 999);
    const count = await Post.countDocuments({ createdAt: { $gte: start, $lte: end } });
    results.push({
      day: start.toLocaleString('default', { weekday: 'short', month: 'short', day: 'numeric' }),
      count,
    });
  }
  return results;
};

// ─────────────────────────────────────────────
// GET /api/admin/stats
// ─────────────────────────────────────────────
const getStats = asyncHandler(async (req, res, next) => {
  const [
    totalUsers,
    totalGroups,
    totalPosts,
    totalMaterials,
    openReports,
    userGrowth,
    postsByDay,
  ] = await Promise.all([
    User.countDocuments(),
    Group.countDocuments(),
    Post.countDocuments(),
    Material.countDocuments(),
    Report.countDocuments({ status: 'open' }),
    getMonthlyGrowth(User, 6),
    getDailyPostCounts(7),
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalUsers,
      totalGroups,
      totalPosts,
      totalMaterials,
      openReports,
      userGrowth,
      postsByDay,
    },
  });
});

// ─────────────────────────────────────────────
// GET /api/admin/users?search=&role=&page=&limit=
// ─────────────────────────────────────────────
const getUsers = asyncHandler(async (req, res, next) => {
  const { search, role, page = 1, limit = 20 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const query = {};
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  if (role) query.role = role;

  const [users, total] = await Promise.all([
    User.find(query).select('-password').skip(skip).limit(parseInt(limit)).lean(),
    User.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: users,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
  });
});

// ─────────────────────────────────────────────
// PUT /api/admin/users/:id/block
// ─────────────────────────────────────────────
const blockUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  user.isBlocked = !user.isBlocked;
  await user.save();

  res.status(200).json({
    success: true,
    message: `User ${user.isBlocked ? 'blocked' : 'unblocked'} successfully`,
    data: user,
  });
});

// ─────────────────────────────────────────────
// DELETE /api/admin/users/:id
// ─────────────────────────────────────────────
const deleteUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Delete user content
  await Promise.all([
    Post.deleteMany({ author: user._id }),
    Material.deleteMany({ uploader: user._id }),
    Comment.deleteMany({ author: user._id }),
  ]);

  await user.deleteOne();

  res.status(200).json({ success: true, message: 'User and their content deleted' });
});

// ─────────────────────────────────────────────
// GET /api/admin/groups
// ─────────────────────────────────────────────
const getGroups = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [groups, total] = await Promise.all([
    Group.find()
      .populate('creator', 'name email profilePicture')
      .skip(skip)
      .limit(parseInt(limit))
      .lean(),
    Group.countDocuments(),
  ]);

  // Attach memberCount
  const groupsWithCount = groups.map((g) => ({
    ...g,
    memberCount: (g.members || []).length,
  }));

  res.status(200).json({
    success: true,
    data: groupsWithCount,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
  });
});

// ─────────────────────────────────────────────
// DELETE /api/admin/groups/:id
// ─────────────────────────────────────────────
const deleteGroup = asyncHandler(async (req, res, next) => {
  const group = await Group.findById(req.params.id);
  if (!group) {
    res.status(404);
    throw new Error('Group not found');
  }

  await group.deleteOne();

  res.status(200).json({ success: true, message: 'Group deleted' });
});

// ─────────────────────────────────────────────
// GET /api/admin/posts
// ─────────────────────────────────────────────
const getPosts = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [posts, total] = await Promise.all([
    Post.find()
      .populate('author', 'name email profilePicture')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean(),
    Post.countDocuments(),
  ]);

  res.status(200).json({
    success: true,
    data: posts,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
  });
});

// ─────────────────────────────────────────────
// DELETE /api/admin/posts/:id
// ─────────────────────────────────────────────
const deletePost = asyncHandler(async (req, res, next) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  await Comment.deleteMany({ post: post._id });
  await post.deleteOne();

  res.status(200).json({ success: true, message: 'Post and its comments deleted' });
});

// ─────────────────────────────────────────────
// GET /api/admin/materials
// ─────────────────────────────────────────────
const getMaterials = asyncHandler(async (req, res, next) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [materials, total] = await Promise.all([
    Material.find()
      .populate('uploader', 'name email profilePicture')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean(),
    Material.countDocuments(),
  ]);

  res.status(200).json({
    success: true,
    data: materials,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
  });
});

// ─────────────────────────────────────────────
// DELETE /api/admin/materials/:id
// ─────────────────────────────────────────────
const deleteMaterial = asyncHandler(async (req, res, next) => {
  const material = await Material.findById(req.params.id);
  if (!material) {
    res.status(404);
    throw new Error('Material not found');
  }

  await material.deleteOne();

  res.status(200).json({ success: true, message: 'Material deleted' });
});

// ─────────────────────────────────────────────
// GET /api/admin/reports?status=&targetType=&page=&limit=
// ─────────────────────────────────────────────
const getReports = asyncHandler(async (req, res, next) => {
  const { status, targetType, page = 1, limit = 20 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);

  const query = {};
  if (status) query.status = status;
  if (targetType) query.targetType = targetType;

  const [reports, total] = await Promise.all([
    Report.find(query)
      .populate('reporter', 'name email profilePicture')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean(),
    Report.countDocuments(query),
  ]);

  // Dynamically populate targetId based on targetType
  const modelMap = { post: Post, user: User, group: Group, material: Material, comment: Comment };

  const populatedReports = await Promise.all(
    reports.map(async (report) => {
      try {
        const TargetModel = modelMap[String(report.targetType).toLowerCase()];
        if (TargetModel && report.targetId) {
          const target = await TargetModel.findById(report.targetId).lean();
          return { ...report, targetDoc: target || null };
        }
      } catch (_) {
        // ignore population errors for deleted content
      }
      return { ...report, targetDoc: null };
    })
  );

  res.status(200).json({
    success: true,
    data: populatedReports,
    total,
    page: parseInt(page),
    pages: Math.ceil(total / parseInt(limit)),
  });
});

// ─────────────────────────────────────────────
// PUT /api/admin/reports/:id
// body: { action: 'dismiss'|'resolve', deleteContent: boolean }
// ─────────────────────────────────────────────
const resolveReport = asyncHandler(async (req, res, next) => {
  const { action, deleteContent } = req.body;

  if (!['dismiss', 'resolve'].includes(action)) {
    res.status(400);
    throw new Error("action must be 'dismiss' or 'resolve'");
  }

  const report = await Report.findById(req.params.id);
  if (!report) {
    res.status(404);
    throw new Error('Report not found');
  }

  // Optionally delete reported content
  if (deleteContent && action === 'resolve') {
    const modelMap = { post: Post, user: User, group: Group, material: Material, comment: Comment };
    const tType = String(report.targetType).toLowerCase();
    const TargetModel = modelMap[tType];
    if (TargetModel && report.targetId) {
      try {
        await TargetModel.findByIdAndDelete(report.targetId);
        // Also clean up comments if the target was a Post
        if (tType === 'post') {
          await Comment.deleteMany({ post: report.targetId });
        }
      } catch (err) {
        console.error('[Admin] Failed to delete reported content:', err.message);
      }
    }
  }

  report.status = action === 'resolve' ? 'resolved' : 'dismissed';
  report.resolvedAt = new Date();
  report.resolvedBy = req.user._id;
  await report.save();

  res.status(200).json({ success: true, data: report, message: `Report ${action}d` });
});

module.exports = {
  getStats,
  getUsers,
  blockUser,
  deleteUser,
  getGroups,
  deleteGroup,
  getPosts,
  deletePost,
  getMaterials,
  deleteMaterial,
  getReports,
  resolveReport,
};
