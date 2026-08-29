import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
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
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';

const NODE_THEMES = {
  trigger: {
    icon: Zap,
    color: 'text-amber-500 dark:text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30 hover:border-amber-500',
    badge: 'bg-amber-500/20 text-amber-700 dark:text-amber-300',
    badgeText: 'Trigger',
  },
  ai_task: {
    icon: Sparkles,
    color: 'text-indigo-500 dark:text-indigo-400',
    bg: 'bg-indigo-500/10',
    border: 'border-indigo-500/30 hover:border-indigo-500',
    badge: 'bg-indigo-500/20 text-indigo-700 dark:text-indigo-300',
    badgeText: 'AI Agent',
  },
  gmail: {
    icon: Mail,
    color: 'text-red-500 dark:text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/30 hover:border-red-500',
    badge: 'bg-red-500/20 text-red-700 dark:text-red-300',
    badgeText: 'Gmail',
  },
  slack: {
    icon: MessageSquare,
    color: 'text-emerald-500 dark:text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30 hover:border-emerald-500',
    badge: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300',
    badgeText: 'Slack',
  },
  discord: {
    icon: MessageCircle,
    color: 'text-violet-500 dark:text-violet-400',
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/30 hover:border-violet-500',
    badge: 'bg-violet-500/20 text-violet-700 dark:text-violet-300',
    badgeText: 'Discord',
  },
  google_sheets: {
    icon: Table,
    color: 'text-teal-500 dark:text-teal-400',
    bg: 'bg-teal-500/10',
    border: 'border-teal-500/30 hover:border-teal-500',
    badge: 'bg-teal-500/20 text-teal-700 dark:text-teal-300',
    badgeText: 'Sheets',
  },
  condition: {
    icon: GitBranch,
    color: 'text-sky-500 dark:text-sky-400',
    bg: 'bg-sky-500/10',
    border: 'border-sky-500/30 hover:border-sky-500',
    badge: 'bg-sky-500/20 text-sky-700 dark:text-sky-300',
    badgeText: 'Logic Branch',
  },
  delay: {
    icon: Clock,
    color: 'text-orange-500 dark:text-orange-400',
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/30 hover:border-orange-500',
    badge: 'bg-orange-500/20 text-orange-700 dark:text-orange-300',
    badgeText: 'Delay',
  },
  transform: {
    icon: Cpu,
    color: 'text-cyan-500 dark:text-cyan-400',
    bg: 'bg-cyan-500/10',
    border: 'border-cyan-500/30 hover:border-cyan-500',
    badge: 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300',
    badgeText: 'Transform',
  },
};

function CustomWorkflowNode({ id, data, selected, type }) {
  const theme = NODE_THEMES[type] || NODE_THEMES.ai_task;
  const IconComponent = theme.icon;
  const label = data?.label || 'Workflow Step';
  const action = data?.action || 'execute';
  const isTrigger = type === 'trigger';

  return (
    <div
      className={`relative min-w-[240px] max-w-[280px] rounded-xl p-4 bg-surface/95 backdrop-blur-md border transition-all duration-200 shadow-xl ${
        selected ? 'border-primary-500 shadow-primary-500/20 ring-2 ring-primary-500/40' : theme.border
      }`}
    >
      {/* Incoming Connection Handle */}
      {!isTrigger && (
        <Handle
          type="target"
          position={Position.Left}
          className="!w-3 !h-3 !bg-slate-400 dark:!bg-slate-700 !border-2 !border-primary-500 hover:!scale-125 transition-transform"
        />
      )}

      {/* Node Header */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2.5">
          <div className={`p-2 rounded-lg ${theme.bg} ${theme.color}`}>
            <IconComponent className="w-5 h-5" />
          </div>
          <div>
            <span className={`text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full ${theme.badge}`}>
              {theme.badgeText}
            </span>
            <h4 className="text-sm font-semibold text-text-main mt-1 leading-snug truncate max-w-[150px]">
              {label}
            </h4>
          </div>
        </div>
      </div>

      {/* Node Action Subtitle / Config preview */}
      <div className="mt-2 pt-2 border-t border-surface-border flex items-center justify-between text-xs text-text-sub">
        <span className="font-mono truncate max-w-[170px]">{action.replace('_', ' ')}</span>
        <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" title="Ready" />
      </div>

      {/* Outgoing Connection Handle */}
      <Handle
        type="source"
        position={Position.Right}
        className="!w-3 !h-3 !bg-primary-500 !border-2 !border-surface hover:!scale-125 transition-transform"
      />
    </div>
  );
}

export const nodeTypes = {
  trigger: memo((props) => <CustomWorkflowNode {...props} type="trigger" />),
  ai_task: memo((props) => <CustomWorkflowNode {...props} type="ai_task" />),
  gmail: memo((props) => <CustomWorkflowNode {...props} type="gmail" />),
  slack: memo((props) => <CustomWorkflowNode {...props} type="slack" />),
  discord: memo((props) => <CustomWorkflowNode {...props} type="discord" />),
  google_sheets: memo((props) => <CustomWorkflowNode {...props} type="google_sheets" />),
  condition: memo((props) => <CustomWorkflowNode {...props} type="condition" />),
  delay: memo((props) => <CustomWorkflowNode {...props} type="delay" />),
  transform: memo((props) => <CustomWorkflowNode {...props} type="transform" />),
};

export default nodeTypes;
