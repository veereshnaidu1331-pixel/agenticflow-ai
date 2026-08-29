const Execution = require('../models/Execution');
const ExecutionLog = require('../models/ExecutionLog');
const orchestrator = require('../agents/orchestrator');

async function listExecutions(query = {}) {
  const { status, workflowId, limit = 50, skip = 0 } = query;
  const filter = {};

  if (status && status !== 'all') {
    filter.status = status;
  }

  if (workflowId) {
    filter.workflowId = String(workflowId);
  }

  const items = await Execution.find(filter).sort({ createdAt: -1 }).skip(Number(skip)).limit(Number(limit));
  const total = await Execution.countDocuments(filter);

  return { items, total };
}

async function getExecutionById(id) {
  const execution = await Execution.findById(id);
  if (!execution) {
    const error = new Error('Execution run not found.');
    error.statusCode = 404;
    throw error;
  }
  return execution;
}

async function getExecutionTimeline(id) {
  const execution = await getExecutionById(id);
  const logs = await ExecutionLog.find({ executionId: String(id) }).sort({ timestamp: 1 });

  return {
    execution,
    timeline: logs,
  };
}

async function pauseExecution(id) {
  const execution = await getExecutionById(id);
  if (execution.status !== 'RUNNING' && execution.status !== 'RETRYING') {
    const error = new Error(`Cannot pause execution with status: ${execution.status}`);
    error.statusCode = 400;
    throw error;
  }

  orchestrator.pauseExecution(id);
  execution.status = 'PAUSED';
  await execution.save();
  return { success: true, status: 'PAUSED' };
}

async function resumeExecution(id) {
  const execution = await getExecutionById(id);
  if (execution.status !== 'PAUSED') {
    const error = new Error(`Cannot resume execution with status: ${execution.status}`);
    error.statusCode = 400;
    throw error;
  }

  orchestrator.resumeExecution(id);
  execution.status = 'RUNNING';
  await execution.save();
  return { success: true, status: 'RUNNING' };
}

async function cancelExecution(id) {
  const execution = await getExecutionById(id);
  if (['COMPLETED', 'FAILED', 'CANCELLED'].includes(execution.status)) {
    const error = new Error(`Execution already finished with status: ${execution.status}`);
    error.statusCode = 400;
    throw error;
  }

  orchestrator.cancelExecution(id);
  execution.status = 'CANCELLED';
  execution.endTime = new Date();
  await execution.save();
  return { success: true, status: 'CANCELLED' };
}

module.exports = {
  listExecutions,
  getExecutionById,
  getExecutionTimeline,
  pauseExecution,
  resumeExecution,
  cancelExecution,
};
