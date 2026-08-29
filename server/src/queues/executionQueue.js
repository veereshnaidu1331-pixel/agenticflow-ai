const { Queue, Worker } = require('bullmq');
const IORedis = require('ioredis');
const config = require('../config/env');
const orchestrator = require('../agents/orchestrator');

let bullQueue = null;
let bullWorker = null;
let isUsingInMemoryQueue = true;

// In-memory queue buffer
const inMemoryQueue = [];
let isProcessingInMemory = false;

async function initQueue() {
  if (config.redisUrl) {
    try {
      console.log(`[Queue] Attempting Redis connection for BullMQ at ${config.redisUrl.replace(/:([^:@]{4})[^:@]*@/, ':****@')}`);
      const connection = new IORedis(config.redisUrl, {
        maxRetriesPerRequest: null,
        connectTimeout: 3000,
        lazyConnect: true,
      });

      await connection.connect();

      bullQueue = new Queue('agentflow-executions', { connection });
      bullWorker = new Worker(
        'agentflow-executions',
        async (job) => {
          console.log(`[BullMQ] Processing execution job ${job.id} (Execution: ${job.data.executionId})`);
          return await orchestrator.runExecution(job.data.executionId, job.data.userId);
        },
        { connection, concurrency: 5 }
      );

      bullWorker.on('completed', (job) => {
        console.log(`[BullMQ] Job ${job.id} completed successfully`);
      });

      bullWorker.on('failed', (job, err) => {
        console.error(`[BullMQ] Job ${job.id} failed:`, err.message);
      });

      isUsingInMemoryQueue = false;
      console.log('[Queue] BullMQ background worker initialized on Redis.');
      return;
    } catch (err) {
      console.warn(`[Queue] Redis connection failed: ${err.message}. Falling back to In-Memory Execution Queue.`);
    }
  } else {
    console.log('[Queue] No REDIS_URL configured. Initializing High-Performance In-Memory Background Queue.');
  }

  isUsingInMemoryQueue = true;
}

/**
 * Adds an execution job to BullMQ or the In-Memory worker
 */
async function addExecutionJob({ executionId, userId, inputs = {} }) {
  if (!isUsingInMemoryQueue && bullQueue) {
    const job = await bullQueue.add('execute-workflow', { executionId, userId, inputs }, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 1000 },
    });
    return { jobId: job.id, type: 'bullmq' };
  }

  // In-Memory async processing
  inMemoryQueue.push({ executionId, userId, inputs });
  processInMemoryQueue();

  return { jobId: `mem_${Date.now()}`, type: 'in-memory' };
}

async function processInMemoryQueue() {
  if (isProcessingInMemory || inMemoryQueue.length === 0) return;
  isProcessingInMemory = true;

  while (inMemoryQueue.length > 0) {
    const task = inMemoryQueue.shift();
    try {
      // Execute asynchronously in background
      await orchestrator.runExecution(task.executionId, task.userId);
    } catch (err) {
      console.error(`[In-Memory Queue] Execution task ${task.executionId} failed:`, err.message);
    }
  }

  isProcessingInMemory = false;
}

module.exports = {
  initQueue,
  addExecutionJob,
};
