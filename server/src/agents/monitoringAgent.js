/**
 * Monitoring Agent
 * Generates telemetry, metrics, structured timeline payloads, and health signals.
 */
class MonitoringAgent {
  constructor() {
    this.name = 'monitoring';
  }

  /**
   * Generates a telemetry timeline event snapshot
   */
  createEvent(executionId, workflowId, nodeId, agent, level, message, metadata = {}) {
    return {
      executionId: String(executionId),
      workflowId: String(workflowId),
      nodeId: nodeId ? String(nodeId) : null,
      agent,
      level, // 'info' | 'warning' | 'error' | 'success'
      message,
      metadata: {
        ...metadata,
        memoryUsage: process.memoryUsage ? Math.round(process.memoryUsage().heapUsed / 1024 / 1024) + 'MB' : undefined,
      },
      timestamp: new Date(),
    };
  }

  /**
   * Generates execution summary statistics
   */
  summarize(executionLogs = []) {
    const agentBreakdown = {
      planner: 0,
      execution: 0,
      validation: 0,
      recovery: 0,
      monitoring: 0,
    };

    let errorCount = 0;
    let warningCount = 0;

    executionLogs.forEach(log => {
      if (agentBreakdown[log.agent] !== undefined) {
        agentBreakdown[log.agent]++;
      }
      if (log.level === 'error') errorCount++;
      if (log.level === 'warning') warningCount++;
    });

    return {
      totalEvents: executionLogs.length,
      agentBreakdown,
      errorCount,
      warningCount,
      healthScore: Math.max(0, 100 - errorCount * 25 - warningCount * 5),
    };
  }
}

module.exports = new MonitoringAgent();
