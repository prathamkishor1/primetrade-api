const express = require('express');
const { body, query, param } = require('express-validator');
const router = express.Router();

const { getTasks, getTask, createTask, updateTask, patchTask, deleteTask } = require('../../controllers/task.controller');
const { protect } = require('../../middleware/auth.middleware');
const { validate } = require('../../middleware/validate.middleware');

/**
 * @swagger
 * tags:
 *   - name: Tasks
 *     description: Task management endpoints
 */

const taskBodyValidation = [
  body('title').trim().isLength({ min: 3, max: 100 }).withMessage('Title must be 3–100 characters').escape(),
  body('description').optional().trim().isLength({ max: 1000 }).withMessage('Description max 1000 chars').escape(),
  body('status').optional().isIn(['todo', 'in_progress', 'done']).withMessage('Invalid status'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority'),
  body('dueDate').optional().isISO8601().withMessage('Invalid date format').toDate(),
  body('tags').optional().isArray({ max: 10 }).withMessage('Max 10 tags'),
  body('tags.*').optional().trim().isLength({ max: 30 }).escape(),
];

const idValidation = [param('id').isMongoId().withMessage('Invalid task ID')];

// All task routes require auth
router.use(protect);

router
  .route('/')
  .get(getTasks)
  .post(taskBodyValidation, validate, createTask);

router
  .route('/:id')
  .get(idValidation, validate, getTask)
  .put(idValidation, taskBodyValidation, validate, updateTask)
  .patch(idValidation, validate, patchTask)
  .delete(idValidation, validate, deleteTask);

module.exports = router;
