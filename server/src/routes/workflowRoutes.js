const express = require('express');
const { body } = require('express-validator');
const workflowController = require('../controllers/workflowController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { handleValidationErrors } = require('../middleware/errorMiddleware');

const router = express.Router();

// GET /api/workflows/dashboard - Aggregated stats
router.get('/dashboard', authMiddleware, workflowController.getDashboard);

// POST /api/workflows/generate - Generate workflow graph from prompt via AI
router.post(
  '/generate',
  authMiddleware,
  [
    body('prompt').trim().notEmpty().withMessage('Prompt cannot be empty.'),
    handleValidationErrors,
  ],
  workflowController.generateWorkflow
);

// GET /api/workflows - List user workflows
router.get('/', authMiddleware, workflowController.listWorkflows);

// POST /api/workflows - Create new workflow
router.post(
  '/',
  authMiddleware,
  [
    body('name').trim().notEmpty().withMessage('Workflow name is required.'),
    handleValidationErrors,
  ],
  workflowController.createWorkflow
);

// GET /api/workflows/:id - Fetch single workflow
router.get('/:id', authMiddleware, workflowController.getWorkflow);

// PUT /api/workflows/:id - Update workflow
router.put('/:id', authMiddleware, workflowController.updateWorkflow);

// POST /api/workflows/:id/duplicate - Clone workflow
router.post('/:id/duplicate', authMiddleware, workflowController.duplicateWorkflow);

// POST /api/workflows/:id/execute - Trigger execution run
router.post('/:id/execute', authMiddleware, workflowController.executeWorkflow);

// DELETE /api/workflows/:id - Delete workflow
router.delete('/:id', authMiddleware, workflowController.deleteWorkflow);

module.exports = router;
