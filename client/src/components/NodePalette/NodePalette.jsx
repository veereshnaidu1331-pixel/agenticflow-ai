import React, { useState } from 'react';
import { 
  Zap, 
  Sparkles, 
  Mail, 
  MessageSquare, 
  MessageCircle, 
  Table, 
  GitBranch, 
  Clock, 
  Cpu, 
  Search, 
  Plus 
} from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';

const PALETTE_CATEGORIES = [
  {
    name: 'Triggers',
    items: [
      {
        type: 'trigger',
        label: 'Webhook Trigger',
        category: 'Trigger',
        action: 'webhook_receive',
        icon: Zap,
        color: 'text-amber-500 dark:text-amber-400',
        bg: 'bg-amber-500/10',
        description: 'Starts workflow on incoming HTTP event',
        defaultConfig: { method: 'POST', webhookPath: '/webhook/event' },
      },
      {
        type: 'trigger',
        label: 'Schedule Trigger',
        category: 'Trigger',
        action: 'schedule_timer',
        icon: Clock,
        color: 'text-amber-500 dark:text-amber-400',
        bg: 'bg-amber-500/10',
        description: 'Runs on periodic cron interval',
        defaultConfig: { cron: '0 9 * * *', interval: 'Daily 9 AM' },
      },
    ],
  },
  {
    name: 'AI Intelligence',
    items: [
      {
        type: 'ai_task',
        label: 'AI Classifier & Sentiment',
        category: 'AI',
        action: 'ai_classify',
        icon: Sparkles,
        color: 'text-indigo-500 dark:text-indigo-400',
        bg: 'bg-indigo-500/10',
        description: 'Categorizes inputs and extracts sentiment',
        defaultConfig: { prompt: 'Classify content into categories and score sentiment.' },
      },
      {
        type: 'ai_task',
        label: 'AI Summarizer',
        category: 'AI',
        action: 'ai_summarize',
        icon: Sparkles,
        color: 'text-indigo-500 dark:text-indigo-400',
        bg: 'bg-indigo-500/10',
        description: 'Condenses logs, emails, or payloads into briefs',
        defaultConfig: { prompt: 'Generate executive summary and action items.' },
      },
      {
        type: 'ai_task',
        label: 'AI Logic Reasoner',
        category: 'AI',
        action: 'ai_generate',
        icon: Sparkles,
        color: 'text-indigo-500 dark:text-indigo-400',
        bg: 'bg-indigo-500/10',
        description: 'Autonomous reasoning over complex inputs',
        defaultConfig: { prompt: 'Reason over input and generate structured response.' },
      },
    ],
  },
  {
    name: 'Integrations & Actions',
    items: [
      {
        type: 'gmail',
        label: 'Gmail Send Mail',
        category: 'Integration',
        action: 'send_email',
        icon: Mail,
        color: 'text-red-500 dark:text-red-400',
        bg: 'bg-red-500/10',
        description: 'Dispatches email via Google Workspace',
        defaultConfig: { to: 'team@example.com', subject: 'Automated Alert', body: '<p>Update.</p>' },
      },
      {
        type: 'slack',
        label: 'Slack Message',
        category: 'Integration',
        action: 'post_message',
        icon: MessageSquare,
        color: 'text-emerald-500 dark:text-emerald-400',
        bg: 'bg-emerald-500/10',
        description: 'Sends markdown alert to a Slack channel',
        defaultConfig: { channel: '#general-ops', message: '🔔 Automation update.' },
      },
      {
        type: 'discord',
        label: 'Discord Notification',
        category: 'Integration',
        action: 'send_message',
        icon: MessageCircle,
        color: 'text-violet-500 dark:text-violet-400',
        bg: 'bg-violet-500/10',
        description: 'Posts message to Discord server webhook',
        defaultConfig: { content: '⚡ Alert triggered by Agentflow.' },
      },
      {
        type: 'google_sheets',
        label: 'Append Google Sheet',
        category: 'Integration',
        action: 'append_row',
        icon: Table,
        color: 'text-teal-500 dark:text-teal-400',
        bg: 'bg-teal-500/10',
        description: 'Records structured row in spreadsheet',
        defaultConfig: { spreadsheetId: 'sheet_demo_1', range: 'Sheet1!A1', values: ['{{timestamp}}', 'Logged'] },
      },
    ],
  },
  {
    name: 'Logic & Flow Control',
    items: [
      {
        type: 'condition',
        label: 'Condition Branch',
        category: 'Logic',
        action: 'check_condition',
        icon: GitBranch,
        color: 'text-sky-500 dark:text-sky-400',
        bg: 'bg-sky-500/10',
        description: 'Branches workflow based on boolean logic',
        defaultConfig: { conditionExpression: "inputs.sentiment === 'positive'" },
      },
      {
        type: 'delay',
        label: 'Wait / Delay',
        category: 'Logic',
        action: 'wait',
        icon: Clock,
        color: 'text-orange-500 dark:text-orange-400',
        bg: 'bg-orange-500/10',
        description: 'Pauses execution for specified duration',
        defaultConfig: { delayMs: 1500 },
      },
      {
        type: 'transform',
        label: 'Data Transform',
        category: 'Logic',
        action: 'transform_payload',
        icon: Cpu,
        color: 'text-cyan-500 dark:text-cyan-400',
        bg: 'bg-cyan-500/10',
        description: 'Mutates or structures payload keys',
        defaultConfig: { transformScript: 'return { ...inputs };' },
      },
    ],
  },
];

export default function NodePalette() {
  const [searchTerm, setSearchTerm] = useState('');
  const addNode = useWorkflowStore((state) => state.addNode);

  const handleAdd = (item) => {
    const x = 200 + Math.random() * 80;
    const y = 150 + Math.random() * 80;
    addNode(item.type, { x, y }, {
      label: item.label,
      category: item.category,
      action: item.action,
      config: item.defaultConfig,
    });
  };

  const onDragStart = (event, nodeType, item) => {
    event.dataTransfer.setData('application/agentflow-node', JSON.stringify({
      type: nodeType,
      label: item.label,
      category: item.category,
      action: item.action,
      config: item.defaultConfig,
    }));
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="w-72 bg-surface border-r border-surface-border flex flex-col h-full select-none z-10 transition-colors">
      {/* Search Header */}
      <div className="p-4 border-b border-surface-border">
        <h3 className="text-sm font-semibold text-text-main mb-2.5">Node Palette</h3>
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-sub" />
          <input
            type="text"
            placeholder="Search nodes & actions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-surface-card border border-surface-border rounded-lg text-text-main placeholder-text-sub focus:outline-none focus:border-primary-500 transition-colors"
          />
        </div>
      </div>

      {/* Nodes list */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {PALETTE_CATEGORIES.map((category) => {
          const filtered = category.items.filter(
            (item) =>
              item.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
              item.description.toLowerCase().includes(searchTerm.toLowerCase())
          );

          if (filtered.length === 0) return null;

          return (
            <div key={category.name}>
              <span className="text-[11px] font-semibold text-text-sub uppercase tracking-wider block mb-2 px-1">
                {category.name}
              </span>
              <div className="space-y-1.5">
                {filtered.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={idx}
                      draggable
                      onDragStart={(e) => onDragStart(e, item.type, item)}
                      onClick={() => handleAdd(item)}
                      className="group flex items-start gap-3 p-2.5 rounded-lg bg-surface-card hover:bg-surface border border-surface-border hover:border-primary-500/40 cursor-grab active:cursor-grabbing transition-all duration-150 shadow-sm"
                    >
                      <div className={`p-2 rounded-md ${item.bg} ${item.color} mt-0.5 shrink-0`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h5 className="text-xs font-semibold text-text-main group-hover:text-primary-600 dark:group-hover:text-primary-300 transition-colors truncate">
                            {item.label}
                          </h5>
                          <Plus className="w-3.5 h-3.5 text-text-sub group-hover:text-primary-500 opacity-0 group-hover:opacity-100 transition-all" />
                        </div>
                        <p className="text-[11px] text-text-sub mt-0.5 line-clamp-1 leading-normal">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
