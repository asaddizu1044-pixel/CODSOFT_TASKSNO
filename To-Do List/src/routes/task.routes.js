const express = require('express');

const router = express.Router();

const taskController = require('../controllers/task.controller');

const {
  protect,
} = require('../middleware/auth');

const {
  validateTask,
} = require('../middleware/validate');

// Get statistics
// IMPORTANT: This must be before /:id
router.get(
  '/stats',
  protect,
  taskController.getStats
);

// Get all tasks
router.get(
  '/',
  protect,
  taskController.getAllTasks
);

// Get one task
router.get(
  '/:id',
  protect,
  taskController.getTaskById
);

// Create task
router.post(
  '/',
  protect,
  validateTask,
  taskController.createTask
);

// Update task
router.put(
  '/:id',
  protect,
  taskController.updateTask
);

// Toggle task status
router.patch(
  '/:id/toggle',
  protect,
  taskController.toggleStatus
);

// Delete task
router.delete(
  '/:id',
  protect,
  taskController.deleteTask
);

module.exports = router;