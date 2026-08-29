const executionService = require('../services/executionService');

async function listExecutions(req, res, next) {
  try {
    const result = await executionService.listExecutions(req.query);
    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

async function getExecution(req, res, next) {
  try {
    const { id } = req.params;
    const execution = await executionService.getExecutionById(id);
    return res.status(200).json({ success: true, data: execution });
  } catch (err) {
    next(err);
  }
}

async function getTimeline(req, res, next) {
  try {
    const { id } = req.params;
    const result = await executionService.getExecutionTimeline(id);
    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

async function pause(req, res, next) {
  try {
    const { id } = req.params;
    const result = await executionService.pauseExecution(id);
    return res.status(200).json({ success: true, message: 'Execution paused.', data: result });
  } catch (err) {
    next(err);
  }
}

async function resume(req, res, next) {
  try {
    const { id } = req.params;
    const result = await executionService.resumeExecution(id);
    return res.status(200).json({ success: true, message: 'Execution resumed.', data: result });
  } catch (err) {
    next(err);
  }
}

async function cancel(req, res, next) {
  try {
    const { id } = req.params;
    const result = await executionService.cancelExecution(id);
    return res.status(200).json({ success: true, message: 'Execution cancelled.', data: result });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listExecutions,
  getExecution,
  getTimeline,
  pause,
  resume,
  cancel,
};
