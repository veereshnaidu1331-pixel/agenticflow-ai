const workflowService = require('../services/workflowService');

async function getDashboard(req, res, next) {
  try {
    const userId = req.user.id;
    const stats = await workflowService.getDashboardStats(userId);
    return res.status(200).json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
}

async function listWorkflows(req, res, next) {
  try {
    const userId = req.user.id;
    const result = await workflowService.listWorkflows(userId, req.query);
    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

async function getWorkflow(req, res, next) {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const workflow = await workflowService.getWorkflowById(id, userId);
    return res.status(200).json({ success: true, data: workflow });
  } catch (err) {
    next(err);
  }
}

async function createWorkflow(req, res, next) {
  try {
    const userId = req.user.id;
    const workflow = await workflowService.createWorkflow(userId, req.body);
    return res.status(201).json({ success: true, message: 'Workflow created.', data: workflow });
  } catch (err) {
    next(err);
  }
}

async function updateWorkflow(req, res, next) {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const workflow = await workflowService.updateWorkflow(id, userId, req.body);
    return res.status(200).json({ success: true, message: 'Workflow updated.', data: workflow });
  } catch (err) {
    next(err);
  }
}

async function duplicateWorkflow(req, res, next) {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const duplicated = await workflowService.duplicateWorkflow(id, userId);
    return res.status(201).json({ success: true, message: 'Workflow duplicated.', data: duplicated });
  } catch (err) {
    next(err);
  }
}

async function deleteWorkflow(req, res, next) {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const result = await workflowService.deleteWorkflow(id, userId);
    return res.status(200).json({ success: true, message: 'Workflow deleted.', data: result });
  } catch (err) {
    next(err);
  }
}

async function generateWorkflow(req, res, next) {
  try {
    const userId = req.user ? req.user.id : 'anon';
    const { prompt } = req.body;
    const generated = await workflowService.generateWorkflow(prompt, userId);
    return res.status(200).json({ success: true, message: 'Workflow generated.', data: generated });
  } catch (err) {
    next(err);
  }
}

async function executeWorkflow(req, res, next) {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { inputs } = req.body;
    const execution = await workflowService.triggerExecution(id, userId, inputs);
    return res.status(201).json({
      success: true,
      message: 'Workflow execution initiated.',
      data: {
        executionId: execution._id || execution.id,
        status: execution.status,
        startTime: execution.startTime,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDashboard,
  listWorkflows,
  getWorkflow,
  createWorkflow,
  updateWorkflow,
  duplicateWorkflow,
  deleteWorkflow,
  generateWorkflow,
  executeWorkflow,
};
