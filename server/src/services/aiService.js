const axios = require('axios');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const config = require('../config/env');

/**
 * System prompt to guide LLMs in creating React Flow automation graphs
 */
const SYSTEM_PROMPT = `
You are an expert AI Operations Orchestrator. Your task is to convert a natural language prompt into a complete, executable workflow graph for the Agentflow_AI platform.

You must respond ONLY with a valid JSON object (no markdown fences, no explanatory text outside the JSON) matching this schema:
{
  "name": "Short Descriptive Title",
  "description": "Clear explanation of what the workflow does",
  "tags": ["tag1", "tag2"],
  "triggerConfig": {
    "type": "manual" | "webhook" | "schedule",
    "cron": "0 9 * * *" (if schedule),
    "config": {}
  },
  "nodes": [
    {
      "id": "node_1",
      "type": "trigger" | "ai_task" | "gmail" | "slack" | "discord" | "google_sheets" | "condition" | "delay" | "transform",
      "position": { "x": 250, "y": 100 },
      "data": {
        "label": "Human Readable Label",
        "category": "Trigger" | "AI" | "Integration" | "Logic",
        "action": "webhook_receive" | "ai_summarize" | "ai_classify" | "send_email" | "post_message" | "append_row" | "check_condition" | "wait",
        "config": {
          "prompt": "Prompt for AI",
          "to": "email@example.com",
          "subject": "Subject",
          "channel": "#general",
          "spreadsheetId": "sheet_123",
          "condition": "inputs.sentiment === 'positive'"
        }
      }
    }
  ],
  "edges": [
    {
      "id": "e_node_1-node_2",
      "source": "node_1",
      "target": "node_2",
      "animated": true,
      "label": "optional branch label"
    }
  ]
}

Spacing rules: Keep x spaced by 280-320px for sequential nodes or y spaced by 160-200px for parallel branches.
`;

/**
 * Main prompt-to-workflow generation function
 */
async function generateWorkflowFromPrompt(prompt) {
  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    throw new Error('A valid prompt string is required.');
  }

  // 1. Try OpenRouter if API key is present
  if (config.openrouterApiKey) {
    try {
      console.log('[AI Generator] Attempting generation with OpenRouter API...');
      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model: 'google/gemini-2.0-flash-001',
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: `Generate an automated workflow for this automation request: "${prompt}"` },
          ],
          response_format: { type: 'json_object' },
        },
        {
          headers: {
            Authorization: `Bearer ${config.openrouterApiKey}`,
            'HTTP-Referer': config.clientUrl,
            'X-Title': 'Agentflow AI',
          },
          timeout: 20000,
        }
      );

      const content = response.data.choices[0]?.message?.content;
      if (content) {
        const parsed = cleanAndParseJson(content);
        if (isValidWorkflowGraph(parsed)) {
          return sanitizeWorkflow(parsed, prompt, 'OpenRouter');
        }
      }
    } catch (err) {
      console.warn(`[AI Generator] OpenRouter failed: ${err.message}. Falling back to next tier.`);
    }
  }

  // 2. Try Google Gemini if API key is present
  if (config.geminiApiKey) {
    try {
      console.log('[AI Generator] Attempting generation with Google Gemini SDK...');
      const genAI = new GoogleGenerativeAI(config.geminiApiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      
      const result = await model.generateContent(`${SYSTEM_PROMPT}\n\nUser request: "${prompt}"`);
      const text = result.response.text();
      const parsed = cleanAndParseJson(text);
      if (isValidWorkflowGraph(parsed)) {
        return sanitizeWorkflow(parsed, prompt, 'Gemini');
      }
    } catch (err) {
      console.warn(`[AI Generator] Gemini failed: ${err.message}. Falling back to rule engine.`);
    }
  }

  // 3. Fallback: Deterministic Rule-Based Workflow Compiler
  console.log('[AI Generator] Using Deterministic Rule-Based Graph Compiler.');
  return deterministicWorkflowGenerator(prompt);
}

/**
 * Deterministic rule-based workflow compiler
 */
function deterministicWorkflowGenerator(prompt) {
  const p = prompt.toLowerCase();

  const nodes = [];
  const edges = [];
  let currentX = 100;
  let currentY = 150;
  let prevNodeId = null;
  let nodeIndex = 1;

  function addNode(type, label, category, action, configData) {
    const id = `node_${nodeIndex++}`;
    const node = {
      id,
      type: mapNodeType(type),
      position: { x: currentX, y: currentY },
      data: {
        label,
        category,
        action,
        config: configData,
      },
    };
    nodes.push(node);

    if (prevNodeId) {
      edges.push({
        id: `e_${prevNodeId}-${id}`,
        source: prevNodeId,
        target: id,
        animated: true,
      });
    }

    prevNodeId = id;
    currentX += 300;
    return id;
  }

  // Determine Trigger
  if (p.includes('schedule') || p.includes('daily') || p.includes('every morning') || p.includes('hourly') || p.includes('cron')) {
    addNode('trigger', 'Scheduled Trigger', 'Trigger', 'schedule_timer', {
      cron: p.includes('hourly') ? '0 * * * *' : '0 9 * * *',
      interval: 'Daily at 9:00 AM',
    });
  } else if (p.includes('email') && (p.includes('receive') || p.includes('new email') || p.includes('inbox') || p.includes('when an email'))) {
    addNode('gmail', 'New Email Trigger', 'Trigger', 'read_emails', {
      query: 'is:unread label:inbox',
      batchSize: 5,
    });
  } else if (p.includes('slack') && (p.includes('message received') || p.includes('reaction'))) {
    addNode('slack', 'Slack Message Trigger', 'Trigger', 'subscribe_event', {
      channel: '#support-ops',
    });
  } else {
    addNode('trigger', 'Webhook / Manual Trigger', 'Trigger', 'webhook_receive', {
      webhookPath: '/webhook/agentflow-auto',
      method: 'POST',
    });
  }

  // Determine AI processing steps
  if (p.includes('sentiment') || p.includes('analyze') || p.includes('classify') || p.includes('categorize') || p.includes('route')) {
    addNode('ai_task', 'AI Classifier & Sentiment Agent', 'AI', 'ai_classify', {
      prompt: 'Classify the incoming payload into categories: [High-Priority, Billing, Technical, General] and analyze sentiment.',
      outputFormat: 'JSON',
      model: 'gemini-1.5-flash',
    });
  } else if (p.includes('summarize') || p.includes('summary') || p.includes('digest') || p.includes('extract')) {
    addNode('ai_task', 'AI Summarizer Agent', 'AI', 'ai_summarize', {
      prompt: 'Extract key executive takeaways, action items, and relevant stakeholders.',
      maxTokens: 500,
    });
  } else {
    addNode('ai_task', 'AI Logic & Reasoning Agent', 'AI', 'ai_generate', {
      prompt: `Process and transform the workflow input for: ${prompt.slice(0, 100)}`,
      temperature: 0.2,
    });
  }

  // Branching / Condition logic if requested
  if (p.includes('if') || p.includes('condition') || p.includes('negative') || p.includes('urgent') || p.includes('branch')) {
    addNode('condition', 'Priority & Sentiment Filter', 'Logic', 'check_condition', {
      conditionExpression: "inputs.sentiment === 'negative' || inputs.priority === 'High'",
      trueBranch: 'Escalate immediately',
      falseBranch: 'Log to audit',
    });
  }

  // Integrations / Outputs
  let hasOutput = false;

  if (p.includes('slack') || p.includes('channel') || p.includes('alert team')) {
    addNode('slack', 'Post Slack Alert', 'Integration', 'post_message', {
      channel: '#engineering-alerts',
      message: '🚨 Agentflow AI Alert: Processed automated task with output {{inputs.summary}}',
    });
    hasOutput = true;
  }

  if (p.includes('email') || p.includes('gmail') || p.includes('send mail') || p.includes('notify user')) {
    addNode('gmail', 'Send Gmail Notification', 'Integration', 'send_email', {
      to: 'team-ops@agentflow.ai',
      subject: 'Automation Digest: Processed Event',
      body: '<p>The Agentflow orchestration chain has completed processing the requested action items.</p>',
    });
    hasOutput = true;
  }

  if (p.includes('discord') || p.includes('bot')) {
    addNode('discord', 'Dispatch Discord Webhook', 'Integration', 'send_message', {
      content: '⚡ **Agentflow Notification**: New workflow item executed successfully.',
    });
    hasOutput = true;
  }

  if (p.includes('sheet') || p.includes('excel') || p.includes('spreadsheet') || p.includes('log') || p.includes('record')) {
    addNode('google_sheets', 'Append to Google Sheet', 'Integration', 'append_row', {
      spreadsheetId: '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms',
      range: 'AuditLogs!A1',
      values: ['{{timestamp}}', '{{inputs.category}}', '{{inputs.sentiment}}', '{{inputs.summary}}'],
    });
    hasOutput = true;
  }

  if (!hasOutput) {
    addNode('slack', 'Notify Operations Slack', 'Integration', 'post_message', {
      channel: '#general-ops',
      message: '✅ Automated workflow execution finished successfully.',
    });
  }

  // Extract a clean title from prompt
  const title = prompt
    .split(/[,.]/)[0]
    .replace(/(please|can you|create a|build a|generate a workflow that|when|i want to)/gi, '')
    .trim();

  const name = title.length > 5 ? capitalize(title) : 'Automated Operations Pipeline';

  return {
    name,
    description: `Automated agent workflow synthesized from: "${prompt}"`,
    tags: ['Automated', 'AI-Generated', 'Agentic'],
    triggerConfig: { type: 'manual' },
    nodes,
    edges,
    generatorSource: 'Deterministic Rule Engine',
  };
}

function mapNodeType(type) {
  const allowed = ['trigger', 'ai_task', 'gmail', 'slack', 'discord', 'google_sheets', 'condition', 'delay', 'transform'];
  return allowed.includes(type) ? type : 'ai_task';
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function cleanAndParseJson(text) {
  try {
    let clean = text.replace(/```json/gi, '').replace(/```/g, '').trim();
    const firstBrace = clean.indexOf('{');
    const lastBrace = clean.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1) {
      clean = clean.substring(firstBrace, lastBrace + 1);
    }
    return JSON.parse(clean);
  } catch (err) {
    return null;
  }
}

function isValidWorkflowGraph(obj) {
  return obj && Array.isArray(obj.nodes) && obj.nodes.length > 0 && Array.isArray(obj.edges);
}

function sanitizeWorkflow(wf, prompt, source) {
  return {
    name: wf.name || 'AI Automated Workflow',
    description: wf.description || `Generated from prompt: "${prompt}"`,
    tags: Array.isArray(wf.tags) ? wf.tags : ['AI-Generated'],
    triggerConfig: wf.triggerConfig || { type: 'manual' },
    nodes: wf.nodes.map((n, idx) => ({
      id: n.id || `node_${idx + 1}`,
      type: mapNodeType(n.type),
      position: n.position || { x: 100 + idx * 280, y: 150 },
      data: {
        label: n.data?.label || n.label || `Step ${idx + 1}`,
        category: n.data?.category || 'Task',
        action: n.data?.action || 'execute',
        config: n.data?.config || {},
      },
    })),
    edges: wf.edges.map((e, idx) => ({
      id: e.id || `e_edge_${idx + 1}`,
      source: e.source,
      target: e.target,
      animated: true,
      label: e.label || undefined,
    })),
    generatorSource: source,
  };
}

module.exports = {
  generateWorkflowFromPrompt,
  deterministicWorkflowGenerator,
};
