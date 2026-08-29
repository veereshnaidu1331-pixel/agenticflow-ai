const Workflow = require('../models/Workflow');
const Execution = require('../models/Execution');
const ExecutionLog = require('../models/ExecutionLog');
const aiService = require('./aiService');
const executionQueue = require('../queues/executionQueue');

async function listWorkflows(userId, query = {}) {
  const { search, status, tag, limit = 50, skip = 0 } = query;
  const filter = { owner: String(userId) };

  if (status && status !== 'all') {
    filter.status = status;
  }

  if (tag) {
    filter.tags = tag;
  }

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  const items = await Workflow.find(filter).sort({ updatedAt: -1 }).skip(Number(skip)).limit(Number(limit));
  const total = await Workflow.countDocuments(filter);

  return { items, total };
}

async function getWorkflowById(id, userId) {
  const workflow = await Workflow.findById(id);
  if (!workflow) {
    const error = new Error('Workflow not found.');
    error.statusCode = 404;
    throw error;
  }
  return workflow;
}

async function createWorkflow(userId, data) {
  const workflow = await Workflow.create({
    name: data.name || 'Untitled Automation',
    description: data.description || '',
    owner: String(userId),
    status: data.status || 'draft',
    triggerConfig: data.triggerConfig || { type: 'manual' },
    nodes: data.nodes || [],
    edges: data.edges || [],
    version: 1,
    tags: data.tags || ['Custom'],
  });

  return workflow;
}

async function updateWorkflow(id, userId, data) {
  const workflow = await Workflow.findById(id);
  if (!workflow) {
    const error = new Error('Workflow not found.');
    error.statusCode = 404;
    throw error;
  }

  if (data.name !== undefined) workflow.name = data.name;
  if (data.description !== undefined) workflow.description = data.description;
  if (data.status !== undefined) workflow.status = data.status;
  if (data.triggerConfig !== undefined) workflow.triggerConfig = data.triggerConfig;
  if (data.nodes !== undefined) workflow.nodes = data.nodes;
  if (data.edges !== undefined) workflow.edges = data.edges;
  if (data.tags !== undefined) workflow.tags = data.tags;
  
  // Increment version on update
  workflow.version = (workflow.version || 1) + 1;

  await workflow.save();
  return workflow;
}

async function duplicateWorkflow(id, userId) {
  const original = await Workflow.findById(id);
  if (!original) {
    const error = new Error('Workflow not found.');
    error.statusCode = 404;
    throw error;
  }

  const duplicated = await Workflow.create({
    name: `${original.name} (Copy)`,
    description: original.description,
    owner: String(userId),
    status: 'draft',
    triggerConfig: original.triggerConfig,
    nodes: original.nodes,
    edges: original.edges,
    version: 1,
    tags: original.tags,
  });

  return duplicated;
}

async function deleteWorkflow(id, userId) {
  const workflow = await Workflow.findById(id);
  if (!workflow) {
    const error = new Error('Workflow not found.');
    error.statusCode = 404;
    throw error;
  }

  await Workflow.findByIdAndDelete(id);
  return { success: true, id };
}

async function generateWorkflow(prompt, userId) {
  const generated = await aiService.generateWorkflowFromPrompt(prompt);
  return generated;
}

async function triggerExecution(workflowId, userId, inputs = {}) {
  const workflow = await Workflow.findById(workflowId);
  if (!workflow) {
    const error = new Error('Workflow not found.');
    error.statusCode = 404;
    throw error;
  }

  // Create immutable snapshot of the workflow for this execution run
  const execution = await Execution.create({
    workflowId: workflow._id || workflow.id,
    workflowSnapshot: workflow.toObject ? workflow.toObject() : workflow,
    status: 'PENDING',
    inputs: inputs || {},
    outputs: {},
    retryCount: 0,
    startTime: new Date(),
  });

  // Queue the execution in BullMQ / In-Memory worker
  await executionQueue.addExecutionJob({
    executionId: execution._id || execution.id,
    userId,
    inputs,
  });

  return execution;
}

async function getDashboardStats(userId) {
  const totalWorkflows = await Workflow.countDocuments({ owner: String(userId) });
  const activeWorkflows = await Workflow.countDocuments({ owner: String(userId), status: 'active' });

  // Get execution metrics
  const executions = await Execution.find({}).sort({ createdAt: -1 }).limit(100);
  const totalExecutions = executions.length;
  const completedExecutions = executions.filter(e => e.status === 'COMPLETED').length;
  const failedExecutions = executions.filter(e => e.status === 'FAILED').length;
  const runningExecutions = executions.filter(e => e.status === 'RUNNING' || e.status === 'RETRYING').length;

  const successRate = totalExecutions > 0 ? Math.round((completedExecutions / totalExecutions) * 100) : 100;
  
  const avgDuration = totalExecutions > 0 
    ? Math.round(executions.reduce((acc, curr) => acc + (curr.duration || 0), 0) / totalExecutions) 
    : 0;

  // Recent 5 executions
  const recentExecutions = executions.slice(0, 5);

  // Recent agent activity logs
  const recentLogs = await ExecutionLog.find({}).sort({ timestamp: -1 }).limit(10);

  return {
    metrics: {
      totalWorkflows,
      activeWorkflows,
      totalExecutions,
      completedExecutions,
      failedExecutions,
      runningExecutions,
      successRate,
      avgDurationMs: avgDuration,
    },
    recentExecutions,
    recentActivity: recentLogs,
  };
}

module.exports = {
  listWorkflows,
  getWorkflowById,
  createWorkflow,
  updateWorkflow,
  duplicateWorkflow,
  deleteWorkflow,
  generateWorkflow,
  triggerExecution,
  getDashboardStats,
};
