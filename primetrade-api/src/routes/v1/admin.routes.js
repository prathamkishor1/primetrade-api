const express = require('express');
const router = express.Router();

const { getStats, getUsers, updateUser, deleteUser } = require('../../controllers/admin.controller');
const { protect, authorize } = require('../../middleware/auth.middleware');

/**
 * @swagger
 * tags:
 *   - name: Admin
 *     description: Admin-only endpoints
 */

// All admin routes require auth + admin role
router.use(protect, authorize('admin'));

router.get('/stats', getStats);
router.get('/users', getUsers);
router.patch('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

module.exports = router;
