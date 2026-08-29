import React from 'react';
import { X, Trash2, Sliders, Play, Code, Check } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';

export default function NodeConfigPanel() {
  const selectedNode = useWorkflowStore((state) => state.selectedNode);
  const selectNode = useWorkflowStore((state) => state.selectNode);
  const updateNodeData = useWorkflowStore((state) => state.updateNodeData);
  const deleteNode = useWorkflowStore((state) => state.deleteNode);

  if (!selectedNode) return null;

  const { id, type, data } = selectedNode;
  const config = data?.config || {};

  const handleFieldChange = (key, value) => {
    updateNodeData(id, {
      config: {
        ...config,
        [key]: value,
      },
    });
  };

  const handleLabelChange = (e) => {
    updateNodeData(id, { label: e.target.value });
  };

  const handleActionChange = (e) => {
    updateNodeData(id, { action: e.target.value });
  };

  return (
    <div className="w-80 bg-surface border-l border-surface-border flex flex-col h-full z-10 animate-in slide-in-from-right duration-200 transition-colors">
      {/* Header */}
      <div className="p-4 border-b border-surface-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-primary-500" />
          <h3 className="text-sm font-semibold text-text-main">Step Inspector</h3>
        </div>
        <button
          onClick={() => selectNode(null)}
          className="p-1 rounded-md text-text-sub hover:text-text-main hover:bg-surface-card transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Node Label */}
        <div>
          <label className="block text-xs font-semibold text-text-sub uppercase tracking-wider mb-1.5">
            Step Name
          </label>
          <input
            type="text"
            value={data?.label || ''}
            onChange={handleLabelChange}
            className="w-full px-3 py-2 bg-surface-card border border-surface-border rounded-lg text-sm text-text-main focus:outline-none focus:border-primary-500 transition-colors"
          />
        </div>

        {/* Action Type */}
        <div>
          <label className="block text-xs font-semibold text-text-sub uppercase tracking-wider mb-1.5">
            Action Directive
          </label>
          <input
            type="text"
            value={data?.action || ''}
            onChange={handleActionChange}
            className="w-full px-3 py-2 bg-surface-card border border-surface-border rounded-lg text-sm font-mono text-text-main focus:outline-none focus:border-primary-500 transition-colors"
          />
        </div>

        <div className="border-t border-surface-border pt-3">
          <span className="text-xs font-semibold text-text-sub uppercase tracking-wider block mb-3">
            Parameters & Config
          </span>

          {/* Dynamic configs by node type */}
          {type === 'trigger' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-text-sub mb-1">Trigger Method</label>
                <select
                  value={config.method || 'POST'}
                  onChange={(e) => handleFieldChange('method', e.target.value)}
                  className="w-full px-3 py-2 bg-surface-card border border-surface-border rounded-lg text-xs text-text-main focus:outline-none focus:border-primary-500"
                >
                  <option value="POST">POST Webhook</option>
                  <option value="GET">GET Webhook</option>
                  <option value="CRON">Cron Schedule</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-text-sub mb-1">Webhook Path / Cron Expression</label>
                <input
                  type="text"
                  value={config.webhookPath || config.cron || ''}
                  onChange={(e) => handleFieldChange('webhookPath', e.target.value)}
                  placeholder="/webhook/agentflow-event"
                  className="w-full px-3 py-2 bg-surface-card border border-surface-border rounded-lg text-xs font-mono text-text-main focus:outline-none focus:border-primary-500"
                />
              </div>
            </div>
          )}

          {type === 'ai_task' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-text-sub mb-1">AI Prompt / Instruction</label>
                <textarea
                  rows={4}
                  value={config.prompt || ''}
                  onChange={(e) => handleFieldChange('prompt', e.target.value)}
                  placeholder="Describe task for AI agent..."
                  className="w-full px-3 py-2 bg-surface-card border border-surface-border rounded-lg text-xs text-text-main focus:outline-none focus:border-primary-500 resize-none"
                />
              </div>
              <div>
                <label className="block text-xs text-text-sub mb-1">Target Model</label>
                <select
                  value={config.model || 'gemini-1.5-flash'}
                  onChange={(e) => handleFieldChange('model', e.target.value)}
                  className="w-full px-3 py-2 bg-surface-card border border-surface-border rounded-lg text-xs text-text-main focus:outline-none focus:border-primary-500"
                >
                  <option value="gemini-1.5-flash">Google Gemini 1.5 Flash</option>
                  <option value="openai/gpt-4o-mini">OpenRouter / GPT-4o Mini</option>
                  <option value="anthropic/claude-3-haiku">Claude 3 Haiku</option>
                </select>
              </div>
            </div>
          )}

          {type === 'gmail' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-text-sub mb-1">Recipient (To)</label>
                <input
                  type="text"
                  value={config.to || ''}
                  onChange={(e) => handleFieldChange('to', e.target.value)}
                  placeholder="recipient@domain.com or {{inputs.email}}"
                  className="w-full px-3 py-2 bg-surface-card border border-surface-border rounded-lg text-xs text-text-main focus:outline-none focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-xs text-text-sub mb-1">Subject</label>
                <input
                  type="text"
                  value={config.subject || ''}
                  onChange={(e) => handleFieldChange('subject', e.target.value)}
                  placeholder="Subject line..."
                  className="w-full px-3 py-2 bg-surface-card border border-surface-border rounded-lg text-xs text-text-main focus:outline-none focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-xs text-text-sub mb-1">Email Body (HTML/Text)</label>
                <textarea
                  rows={3}
                  value={config.body || ''}
                  onChange={(e) => handleFieldChange('body', e.target.value)}
                  placeholder="<p>Message content...</p>"
                  className="w-full px-3 py-2 bg-surface-card border border-surface-border rounded-lg text-xs text-text-main focus:outline-none focus:border-primary-500 resize-none"
                />
              </div>
            </div>
          )}

          {type === 'slack' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-text-sub mb-1">Slack Channel</label>
                <input
                  type="text"
                  value={config.channel || ''}
                  onChange={(e) => handleFieldChange('channel', e.target.value)}
                  placeholder="#general or C0123456"
                  className="w-full px-3 py-2 bg-surface-card border border-surface-border rounded-lg text-xs text-text-main focus:outline-none focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-xs text-text-sub mb-1">Message Template</label>
                <textarea
                  rows={3}
                  value={config.message || ''}
                  onChange={(e) => handleFieldChange('message', e.target.value)}
                  placeholder="🚨 Alert: {{inputs.summary}}"
                  className="w-full px-3 py-2 bg-surface-card border border-surface-border rounded-lg text-xs text-text-main focus:outline-none focus:border-primary-500 resize-none"
                />
              </div>
            </div>
          )}

          {type === 'discord' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-text-sub mb-1">Discord Message</label>
                <textarea
                  rows={3}
                  value={config.content || ''}
                  onChange={(e) => handleFieldChange('content', e.target.value)}
                  placeholder="⚡ Bot alert: {{inputs.message}}"
                  className="w-full px-3 py-2 bg-surface-card border border-surface-border rounded-lg text-xs text-text-main focus:outline-none focus:border-primary-500 resize-none"
                />
              </div>
            </div>
          )}

          {type === 'google_sheets' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-text-sub mb-1">Spreadsheet ID</label>
                <input
                  type="text"
                  value={config.spreadsheetId || ''}
                  onChange={(e) => handleFieldChange('spreadsheetId', e.target.value)}
                  placeholder="1BxiMVs0XRA5nFMdKvB..."
                  className="w-full px-3 py-2 bg-surface-card border border-surface-border rounded-lg text-xs text-text-main focus:outline-none focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-xs text-text-sub mb-1">Range</label>
                <input
                  type="text"
                  value={config.range || 'Sheet1!A1'}
                  onChange={(e) => handleFieldChange('range', e.target.value)}
                  className="w-full px-3 py-2 bg-surface-card border border-surface-border rounded-lg text-xs font-mono text-text-main focus:outline-none focus:border-primary-500"
                />
              </div>
            </div>
          )}

          {type === 'condition' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-text-sub mb-1">Condition Expression</label>
                <input
                  type="text"
                  value={config.conditionExpression || ''}
                  onChange={(e) => handleFieldChange('conditionExpression', e.target.value)}
                  placeholder="inputs.sentiment === 'positive'"
                  className="w-full px-3 py-2 bg-surface-card border border-surface-border rounded-lg text-xs font-mono text-text-main focus:outline-none focus:border-primary-500"
                />
              </div>
            </div>
          )}

          {type === 'delay' && (
            <div>
              <label className="block text-xs text-text-sub mb-1">Delay (milliseconds)</label>
              <input
                type="number"
                value={config.delayMs || 1000}
                onChange={(e) => handleFieldChange('delayMs', parseInt(e.target.value, 10))}
                className="w-full px-3 py-2 bg-surface-card border border-surface-border rounded-lg text-xs text-text-main focus:outline-none focus:border-primary-500"
              />
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-surface-border">
        <button
          onClick={() => deleteNode(id)}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 rounded-lg text-xs font-medium transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Delete Step from Workflow
        </button>
      </div>
    </div>
  );
}
