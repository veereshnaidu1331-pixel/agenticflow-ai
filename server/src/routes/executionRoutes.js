const express = require('express');
const executionController = require('../controllers/executionController');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// GET /api/executions - List executions
router.get('/', authMiddleware, executionController.listExecutions);

// GET /api/executions/:id - Fetch single execution
router.get('/:id', authMiddleware, executionController.getExecution);

// GET /api/executions/:id/timeline - Fetch agent timeline
router.get('/:id/timeline', authMiddleware, executionController.getTimeline);

// POST /api/executions/:id/pause - Pause execution
router.post('/:id/pause', authMiddleware, executionController.pause);

// POST /api/executions/:id/resume - Resume execution
router.post('/:id/resume', authMiddleware, executionController.resume);

// POST /api/executions/:id/cancel - Cancel execution
router.post('/:id/cancel', authMiddleware, executionController.cancel);

module.exports = router;
