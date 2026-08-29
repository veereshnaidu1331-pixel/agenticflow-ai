const { test, describe, before } = require('node:test');
const assert = require('node:assert/strict');

const { connectDB } = require('../src/config/db');
const authService = require('../src/services/authService');
const aiService = require('../src/services/aiService');
const workflowService = require('../src/services/workflowService');
const orchestrator = require('../src/agents/orchestrator');
const plannerAgent = require('../src/agents/plannerAgent');
const executionAgent = require('../src/agents/executionAgent');
const validationAgent = require('../src/agents/validationAgent');
const recoveryAgent = require('../src/agents/recoveryAgent');
const { encrypt, decrypt } = require('../src/utils/encryption');

describe('Agentflow_AI System & Multi-Agent Test Suite', () => {
  let testUser = null;
  let testWorkflow = null;

  before(async () => {
    await connectDB();
  });

  test('1. Cryptographic AES-256-GCM Encryption & Decryption', () => {
    const secretPayload = {
      accessToken: 'xoxb-9999-secret-slack-token',
      refreshToken: 'refresh-abc-123-secret',
    };

    const encrypted = encrypt(secretPayload);
    assert.ok(encrypted, 'Encryption should return a non-null string');
    assert.ok(encrypted.includes(':'), 'Encrypted format should be iv:tag:data');

    const decrypted = decrypt(encrypted, true);
    assert.deepEqual(decrypted, secretPayload, 'Decrypted object should match original payload exactly');
  });

  test('2. Authentication System (Registration, Password Hashing, JWT)', async () => {
    const email = `test_${Date.now()}@agentflow.ai`;
    const regResult = await authService.register({
      name: 'Test Operator',
      email,
      password: 'StrongPassword123!',
      role: 'operator',
    });

    assert.ok(regResult.token, 'Registration should issue a JWT token');
    assert.equal(regResult.user.email, email);

    // Login test
    const loginResult = await authService.login({
      email,
      password: 'StrongPassword123!',
    });
    assert.ok(loginResult.token, 'Login should issue a valid token');
    assert.equal(loginResult.user.name, 'Test Operator');

    testUser = loginResult.user;
  });

  test('3. AI Workflow Generation (Prompt to Graph Synthesis)', async () => {
    const prompt = 'When a customer sends an email, classify sentiment with AI, if negative alert Slack, otherwise append to Google Sheets';
    const workflow = await aiService.generateWorkflowFromPrompt(prompt);

    assert.ok(workflow.name, 'Generated workflow should have a title');
    assert.ok(Array.isArray(workflow.nodes) && workflow.nodes.length >= 3, 'Should synthesize at least 3 nodes');
    assert.ok(Array.isArray(workflow.edges) && workflow.edges.length >= 2, 'Should synthesize connected edges');

    const hasTrigger = workflow.nodes.some(n => n.type === 'trigger' || n.type === 'gmail');
    const hasAI = workflow.nodes.some(n => n.type === 'ai_task');
    assert.ok(hasTrigger, 'Graph should include a trigger node');
    assert.ok(hasAI, 'Graph should include an AI reasoning node');
  });

  test('4. Planner Agent (Topological Sort & Confidence Score)', async () => {
    const nodes = [
      { id: 'node_1', type: 'trigger', data: { label: 'Webhook' } },
      { id: 'node_2', type: 'ai_task', data: { label: 'AI Classifier' } },
      { id: 'node_3', type: 'slack', data: { label: 'Slack Alert' } },
    ];
    const edges = [
      { source: 'node_1', target: 'node_2' },
      { source: 'node_2', target: 'node_3' },
    ];

    const planResult = await plannerAgent.plan(nodes, edges);
    assert.equal(planResult.executionPlan.length, 3);
    assert.equal(planResult.executionPlan[0].id, 'node_1');
    assert.equal(planResult.executionPlan[1].id, 'node_2');
    assert.equal(planResult.executionPlan[2].id, 'node_3');
    assert.ok(planResult.confidenceScore >= 0.8, 'Confidence score should be high for valid DAG');
  });

  test('5. Execution & Validation Agents', async () => {
    const aiNode = {
      id: 'test_ai_node',
      type: 'ai_task',
      data: {
        action: 'ai_classify',
        config: { prompt: 'Analyze sentiment for {{inputs.text}}' },
      },
    };

    const context = { inputs: { text: 'Outstanding platform efficiency!' } };
    const execResult = await executionAgent.execute(aiNode, context, testUser.id);
    assert.equal(execResult.status, 'SUCCESS');
    assert.ok(execResult.output.sentiment);

    const valResult = await validationAgent.validate(aiNode, execResult);
    assert.equal(valResult.isValid, true, 'Output should satisfy contract validation');
  });

  test('6. Recovery Agent (Error Classification & Exponential Backoff)', async () => {
    const rateLimitError = new Error('Rate limit 429 quota exceeded');
    const decision1 = await recoveryAgent.handleFailure(rateLimitError, {}, 0);
    assert.equal(decision1.classification, 'RATE_LIMIT');
    assert.equal(decision1.action, 'RETRY_WITH_BACKOFF');
    assert.equal(decision1.backoffMs, 1000);

    const authError = new Error('AUTH_EXPIRED');
    const decision2 = await recoveryAgent.handleFailure(authError, {}, 0);
    assert.equal(decision2.classification, 'AUTH_EXPIRED');
    assert.equal(decision2.action, 'ESCALATE', 'Auth expired should escalate to human operator');
  });

  test('7. End-to-End Orchestrator Pipeline Run (5 Agents)', async () => {
    // Create workflow
    const createdWf = await workflowService.createWorkflow(testUser.id, {
      name: 'E2E Test Flow',
      description: 'End-to-end multi-agent test execution',
      nodes: [
        { id: 'n1', type: 'trigger', data: { label: 'Start Trigger', action: 'webhook_receive', config: {} } },
        { id: 'n2', type: 'ai_task', data: { label: 'AI Summarizer', action: 'ai_summarize', config: { prompt: 'Summarize' } } },
        { id: 'n3', type: 'slack', data: { label: 'Slack Notify', action: 'post_message', config: { channel: '#ops', message: 'Done' } } },
      ],
      edges: [
        { id: 'e1', source: 'n1', target: 'n2' },
        { id: 'e2', source: 'n2', target: 'n3' },
      ],
    });

    testWorkflow = createdWf;

    // Trigger execution
    const execution = await workflowService.triggerExecution(createdWf._id || createdWf.id, testUser.id, {
      customer: 'Acme Corp',
      event: 'Incident Resolved',
    });

    assert.ok(execution, 'Execution should be initialized');

    // Run directly through orchestrator
    const completedExec = await orchestrator.runExecution(execution._id || execution.id, testUser.id);
    assert.equal(completedExec.status, 'COMPLETED', 'Execution should finish in COMPLETED status');
    assert.ok(completedExec.duration > 0, 'Duration should be recorded');
    assert.ok(completedExec.outputs, 'Outputs should be captured');
  });
});
