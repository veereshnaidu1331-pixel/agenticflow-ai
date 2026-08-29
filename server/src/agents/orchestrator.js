const Execution = require('../models/Execution');
const ExecutionLog = require('../models/ExecutionLog');
const Notification = require('../models/Notification');
const AgentMemory = require('../models/AgentMemory');
const plannerAgent = require('./plannerAgent');
const executionAgent = require('./executionAgent');
const validationAgent = require('./validationAgent');
const recoveryAgent = require('./recoveryAgent');
const monitoringAgent = require('./monitoringAgent');
const { emitToExecution, emitToUser } = require('../config/socket');

// Check LangGraph availability
let langGraphStatus = 'not-installed';
try {
  require('@langchain/langgraph');
  langGraphStatus = 'available';
} catch (e) {
  langGraphStatus = 'not-installed';
}

// Active in-flight execution controllers to support pause/resume/cancel
const activeExecutions = new Map();

/**
 * Main Orchestrator Engine
 */
class Orchestrator {
  constructor() {
    this.langGraph = langGraphStatus;
  }

  /**
   * Runs an execution through the 5-agent pipeline
   * @param {string} executionId 
   * @param {string} userId 
   * @returns {Promise<object>}
   */
  async runExecution(executionId, userId = '') {
    const execution = await Execution.findById(executionId);
    if (!execution) {
      throw new Error(`Execution ${executionId} not found.`);
    }

    const workflow = execution.workflowSnapshot;
    const nodes = workflow.nodes || [];
    const edges = workflow.edges || [];

    // Controller state for pause/cancel signals
    const controlState = {
      isPaused: false,
      isCancelled: false,
      resumeResolver: null,
    };
    activeExecutions.set(String(executionId), controlState);

    const startTime = Date.now();
    execution.status = 'RUNNING';
    execution.startTime = new Date(startTime);
    await execution.save();

    await this.logEvent(executionId, workflow._id || workflow.id, null, 'monitoring', 'info', `Execution initialized. Orchestrator runtime active (langGraph: ${this.langGraph}).`, {
      langGraph: this.langGraph,
      nodeCount: nodes.length,
      edgeCount: edges.length,
    });

    let context = {
      inputs: execution.inputs || {},
      outputs: {},
      stepOutputs: {},
    };

    try {
      // 1. Planner Agent Stage
      await this.logEvent(executionId, workflow._id || workflow.id, null, 'planner', 'info', 'Planner Agent analyzing workflow graph topology...');
      const planResult = await plannerAgent.plan(nodes, edges, context);
      
      await this.logEvent(
        executionId,
        workflow._id || workflow.id,
        null,
        'planner',
        'success',
        `Planner generated sequence (${planResult.executionPlan.length} nodes). Confidence score: ${(planResult.confidenceScore * 100).toFixed(0)}%. ${planResult.reasoning}`,
        {
          confidenceScore: planResult.confidenceScore,
          plan: planResult.executionPlan.map(n => ({ id: n.id, label: n.data?.label || n.type })),
        }
      );

      // Save plan to AgentMemory
      await AgentMemory.create({
        workflowId: workflow._id || workflow.id,
        executionId,
        agentId: 'planner',
        key: 'execution_plan',
        value: planResult.executionPlan.map(n => n.id),
        confidenceScore: planResult.confidenceScore,
      });

      const sequence = planResult.executionPlan;
      let totalRetries = 0;

      // 2. Iterate through each node in the plan
      for (let i = 0; i < sequence.length; i++) {
        const node = sequence[i];

        // Check for cancellation
        if (controlState.isCancelled) {
          execution.status = 'CANCELLED';
          execution.endTime = new Date();
          execution.duration = Date.now() - startTime;
          await execution.save();
          await this.logEvent(executionId, workflow._id || workflow.id, node.id, 'monitoring', 'warning', 'Execution cancelled by operator.');
          activeExecutions.delete(String(executionId));
          return execution;
        }

        // Check for pause
        if (controlState.isPaused) {
          execution.status = 'PAUSED';
          execution.currentNode = node.id;
          await execution.save();
          await this.logEvent(executionId, workflow._id || workflow.id, node.id, 'monitoring', 'warning', `Execution paused at node ${node.id}. Waiting for resume signal...`);
          
          // Wait until resumed or cancelled
          await new Promise((resolve) => {
            controlState.resumeResolver = resolve;
          });

          if (controlState.isCancelled) {
            execution.status = 'CANCELLED';
            execution.endTime = new Date();
            execution.duration = Date.now() - startTime;
            await execution.save();
            activeExecutions.delete(String(executionId));
            return execution;
          }

          execution.status = 'RUNNING';
          await execution.save();
          await this.logEvent(executionId, workflow._id || workflow.id, node.id, 'monitoring', 'info', `Execution resumed at node ${node.id}.`);
        }

        // Update current node
        execution.currentNode = node.id;
        await execution.save();

        const nodeLabel = node.data?.label || node.type || node.id;
        await this.logEvent(
          executionId,
          workflow._id || workflow.id,
          node.id,
          'execution',
          'info',
          `Execution Agent starting step ${i + 1}/${sequence.length}: "${nodeLabel}"`,
          { nodeType: node.type, action: node.data?.action }
        );

        // Step execution with retry loop managed by Recovery Agent
        let stepCompleted = false;
        let attempt = 0;

        while (!stepCompleted) {
          try {
            // Execution Agent runs node
            const executionResult = await executionAgent.execute(node, context, userId);

            // Validation Agent verifies output
            await this.logEvent(executionId, workflow._id || workflow.id, node.id, 'validation', 'info', `Validation Agent inspecting output for "${nodeLabel}"...`);
            const validationResult = await validationAgent.validate(node, executionResult);

            if (!validationResult.isValid) {
              const valError = new Error(validationResult.message);
              valError.missingFields = validationResult.missingFields;
              throw valError;
            }

            await this.logEvent(
              executionId,
              workflow._id || workflow.id,
              node.id,
              'validation',
              'success',
              `Validation passed for "${nodeLabel}". Integrity check verified (${validationResult.validatedFieldsCount} attributes).`
            );

            await this.logEvent(
              executionId,
              workflow._id || workflow.id,
              node.id,
              'execution',
              'success',
              `Completed step "${nodeLabel}" in ${executionResult.duration}ms.`,
              { output: executionResult.output }
            );

            // Store step output into running context
            context.stepOutputs[node.id] = executionResult.output;
            context = { ...context, ...executionResult.output, inputs: { ...context.inputs, ...executionResult.output } };
            stepCompleted = true;
          } catch (err) {
            console.warn(`[Orchestrator] Error on node ${node.id}: ${err.message}`);

            // Recovery Agent classifies and decides strategy
            await this.logEvent(executionId, workflow._id || workflow.id, node.id, 'recovery', 'warning', `Recovery Agent analyzing failure on "${nodeLabel}": ${err.message}`);
            const recoveryDecision = await recoveryAgent.handleFailure(err, context, attempt);

            if (recoveryDecision.action === 'RETRY_WITH_BACKOFF') {
              totalRetries++;
              execution.status = 'RETRYING';
              execution.retryCount = totalRetries;
              await execution.save();

              await this.logEvent(
                executionId,
                workflow._id || workflow.id,
                node.id,
                'recovery',
                'warning',
                `Recovery Agent: ${recoveryDecision.reason}`,
                { backoffMs: recoveryDecision.backoffMs, attempt: recoveryDecision.attempt }
              );

              await new Promise(r => setTimeout(r, recoveryDecision.backoffMs));
              attempt++;
            } else {
              // ESCALATE / FATAL ERROR
              await this.logEvent(
                executionId,
                workflow._id || workflow.id,
                node.id,
                'recovery',
                'error',
                `Recovery Agent: ${recoveryDecision.reason}`,
                { classification: recoveryDecision.classification }
              );

              throw new Error(`[${recoveryDecision.classification}] ${err.message}`);
            }
          }
        }
      }

      // 3. Execution Finished Successfully
      const totalDuration = Date.now() - startTime;
      execution.status = 'COMPLETED';
      execution.endTime = new Date();
      execution.duration = totalDuration;
      execution.outputs = context.stepOutputs;
      execution.currentNode = null;
      await execution.save();

      await this.logEvent(
        executionId,
        workflow._id || workflow.id,
        null,
        'monitoring',
        'success',
        `Workflow run completed successfully in ${totalDuration}ms across ${sequence.length} steps.`,
        { totalDuration, stepCount: sequence.length, langGraph: this.langGraph }
      );

      // Create success notification
      if (userId) {
        await Notification.create({
          owner: userId,
          workflowId: workflow._id || workflow.id,
          executionId,
          type: 'success',
          title: `Execution Completed: ${workflow.name}`,
          message: `Successfully executed ${sequence.length} nodes with zero fatal errors (${totalDuration}ms).`,
        });
        emitToUser(userId, 'notification:new', {
          title: `Execution Completed: ${workflow.name}`,
          type: 'success',
          executionId,
        });
      }

      activeExecutions.delete(String(executionId));
      return execution;
    } catch (fatalError) {
      const totalDuration = Date.now() - startTime;
      execution.status = 'FAILED';
      execution.endTime = new Date();
      execution.duration = totalDuration;
      execution.error = {
        message: fatalError.message,
        stack: fatalError.stack,
      };
      await execution.save();

      await this.logEvent(
        executionId,
        workflow._id || workflow.id,
        execution.currentNode,
        'monitoring',
        'error',
        `Workflow execution failed: ${fatalError.message}`,
        { error: fatalError.message }
      );

      // Create failure notification
      if (userId) {
        await Notification.create({
          owner: userId,
          workflowId: workflow._id || workflow.id,
          executionId,
          type: 'escalation',
          title: `Execution Failed: ${workflow.name}`,
          message: `Failure during step: ${fatalError.message}`,
        });
        emitToUser(userId, 'notification:new', {
          title: `Execution Failed: ${workflow.name}`,
          type: 'escalation',
          executionId,
        });
      }

      activeExecutions.delete(String(executionId));
      return execution;
    }
  }

  /**
   * Writes ExecutionLog and broadcasts live Socket.IO event
   */
  async logEvent(executionId, workflowId, nodeId, agent, level, message, metadata = {}) {
    const logData = monitoringAgent.createEvent(executionId, workflowId, nodeId, agent, level, message, metadata);
    
    // Save to database
    const savedLog = await ExecutionLog.create(logData);

    // Broadcast live event to subscribed browser clients
    emitToExecution(executionId, 'execution:log', {
      _id: savedLog._id || savedLog.id,
      executionId: String(executionId),
      workflowId: String(workflowId),
      nodeId,
      agent,
      level,
      message,
      metadata,
      timestamp: logData.timestamp,
    });

    return savedLog;
  }

  pauseExecution(executionId) {
    const ctrl = activeExecutions.get(String(executionId));
    if (ctrl) {
      ctrl.isPaused = true;
      return true;
    }
    return false;
  }

  resumeExecution(executionId) {
    const ctrl = activeExecutions.get(String(executionId));
    if (ctrl && ctrl.isPaused) {
      ctrl.isPaused = false;
      if (ctrl.resumeResolver) {
        ctrl.resumeResolver();
        ctrl.resumeResolver = null;
      }
      return true;
    }
    return false;
  }

  cancelExecution(executionId) {
    const ctrl = activeExecutions.get(String(executionId));
    if (ctrl) {
      ctrl.isCancelled = true;
      if (ctrl.resumeResolver) {
        ctrl.resumeResolver();
        ctrl.resumeResolver = null;
      }
      return true;
    }
    return false;
  }
}

module.exports = new Orchestrator();
