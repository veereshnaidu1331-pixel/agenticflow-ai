/**
 * Planner Agent
 * Decides execution topology, node sequence, dependencies, and emits confidence score.
 */
class PlannerAgent {
  constructor() {
    this.name = 'planner';
  }

  /**
   * Plans the node execution sequence from nodes and edges
   * @param {Array} nodes 
   * @param {Array} edges 
   * @param {object} context 
   * @returns {{ executionPlan: Array, confidenceScore: number, reasoning: string }}
   */
  async plan(nodes = [], edges = [], context = {}) {
    if (!nodes || nodes.length === 0) {
      return {
        executionPlan: [],
        confidenceScore: 0,
        reasoning: 'Workflow contains no active nodes.',
      };
    }

    // Build Adjacency List and In-Degree count for Topological Sorting
    const inDegree = new Map();
    const adjList = new Map();
    const nodeMap = new Map();

    nodes.forEach(node => {
      inDegree.set(node.id, 0);
      adjList.set(node.id, []);
      nodeMap.set(node.id, node);
    });

    edges.forEach(edge => {
      if (adjList.has(edge.source) && inDegree.has(edge.target)) {
        adjList.get(edge.source).push(edge.target);
        inDegree.set(edge.target, inDegree.get(edge.target) + 1);
      }
    });

    // Kahn's Algorithm for Topological Sort
    const queue = [];
    inDegree.forEach((degree, id) => {
      if (degree === 0) {
        queue.push(id);
      }
    });

    const executionPlan = [];
    while (queue.length > 0) {
      const currentId = queue.shift();
      const node = nodeMap.get(currentId);
      if (node) {
        executionPlan.push(node);
      }

      const neighbors = adjList.get(currentId) || [];
      for (const neighborId of neighbors) {
        inDegree.set(neighborId, inDegree.get(neighborId) - 1);
        if (inDegree.get(neighborId) === 0) {
          queue.push(neighborId);
        }
      }
    }

    // If there were disconnected nodes or cycles, append remaining nodes safely
    if (executionPlan.length < nodes.length) {
      const plannedIds = new Set(executionPlan.map(n => n.id));
      nodes.forEach(n => {
        if (!plannedIds.has(n.id)) {
          executionPlan.push(n);
        }
      });
    }

    // Calculate Confidence Score
    let confidenceScore = 0.95;
    let reasoning = `Successfully constructed execution pipeline of ${executionPlan.length} sequential and branched tasks.`;

    const hasTrigger = executionPlan.some(n => n.type === 'trigger' || n.data?.category === 'Trigger');
    if (!hasTrigger) {
      confidenceScore -= 0.15;
      reasoning += ' Note: No explicit root Trigger node detected; using default invocation entrypoint.';
    }

    if (edges.length === 0 && nodes.length > 1) {
      confidenceScore -= 0.20;
      reasoning += ' Warning: Graph has disconnected nodes; falling back to sequential linear order.';
    }

    return {
      executionPlan,
      confidenceScore: Math.max(0.1, Math.min(1.0, parseFloat(confidenceScore.toFixed(2)))),
      reasoning,
      nodeCount: executionPlan.length,
      edgeCount: edges.length,
    };
  }
}

module.exports = new PlannerAgent();
