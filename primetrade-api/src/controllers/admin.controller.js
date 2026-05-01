const User = require('../models/user.model');
const Task = require('../models/task.model');
const { sendSuccess, sendError } = require('../utils/response.utils');

/**
 * @swagger
 * /admin/stats:
 *   get:
 *     tags: [Admin]
 *     summary: Get platform statistics (admin only)
 *     responses:
 *       200:
 *         description: Platform stats
 *       403:
 *         description: Admin access required
 */
const getStats = async (req, res, next) => {
  try {
    const [totalUsers, totalTasks, tasksByStatus, usersByRole] = await Promise.all([
      User.countDocuments(),
      Task.countDocuments(),
      Task.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    ]);

    sendSuccess(res, {
      data: {
        stats: {
          totalUsers,
          totalTasks,
          tasksByStatus: tasksByStatus.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {}),
          usersByRole: usersByRole.reduce((acc, u) => ({ ...acc, [u._id]: u.count }), {}),
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @swagger
 * /admin/users:
 *   get:
 *     tags: [Admin]
 *     summary: Get all users (admin only)
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of all users
 */
const getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [users, total] = await Promise.all([
      User.find().sort('-createdAt').skip(skip).limit(parseInt(limit)),
      User.countDocuments(),
    ]);

    sendSuccess(res, {
      data: { users },
      meta: { total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @swagger
 * /admin/users/{id}:
 *   patch:
 *     tags: [Admin]
 *     summary: Update user role or status (admin only)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               role:
 *                 type: string
 *                 enum: [user, admin]
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: User updated
 */
const updateUser = async (req, res, next) => {
  try {
    const { role, isActive } = req.body;

    if (req.params.id === req.user._id.toString()) {
      return sendError(res, { statusCode: 400, message: "Admins cannot modify their own role/status." });
    }

    const updates = {};
    if (role !== undefined) updates.role = role;
    if (isActive !== undefined) updates.isActive = isActive;

    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!user) return sendError(res, { statusCode: 404, message: 'User not found.' });

    sendSuccess(res, { message: 'User updated', data: { user } });
  } catch (err) {
    next(err);
  }
};

/**
 * @swagger
 * /admin/users/{id}:
 *   delete:
 *     tags: [Admin]
 *     summary: Delete a user and all their tasks (admin only)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User deleted
 */
const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return sendError(res, { statusCode: 400, message: "Admins cannot delete themselves." });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return sendError(res, { statusCode: 404, message: 'User not found.' });

    // Cascade delete user's tasks
    await Task.deleteMany({ owner: req.params.id });

    sendSuccess(res, { message: `User ${user.email} and all their tasks deleted.` });
  } catch (err) {
    next(err);
  }
};

module.exports = { getStats, getUsers, updateUser, deleteUser };
