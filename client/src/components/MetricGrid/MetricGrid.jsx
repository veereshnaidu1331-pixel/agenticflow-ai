import React from 'react';
import { 
  GitMerge, 
  PlayCircle, 
  CheckCircle2, 
  Clock 
} from 'lucide-react';

export default function MetricGrid({ metrics = {} }) {
  const {
    totalWorkflows = 0,
    activeWorkflows = 0,
    totalExecutions = 0,
    completedExecutions = 0,
    runningExecutions = 0,
    successRate = 100,
    avgDurationMs = 0,
  } = metrics;

  const cards = [
    {
      title: 'Active Workflows',
      value: `${activeWorkflows} / ${totalWorkflows}`,
      subtitle: `${totalWorkflows} total configured pipelines`,
      icon: GitMerge,
      color: 'text-primary-600 dark:text-primary-400',
      bg: 'bg-primary-500/10',
      border: 'border-primary-500/20',
      badge: 'Live',
    },
    {
      title: 'Total Executions',
      value: totalExecutions,
      subtitle: `${runningExecutions} currently active in queue`,
      icon: PlayCircle,
      color: 'text-indigo-600 dark:text-indigo-400',
      bg: 'bg-indigo-500/10',
      border: 'border-indigo-500/20',
      badge: `${completedExecutions} completed`,
    },
    {
      title: 'Success Rate',
      value: `${successRate}%`,
      subtitle: 'Validated across 5-agent chain',
      icon: CheckCircle2,
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-500/10',
      border: 'border-emerald-500/20',
      badge: 'Optimal',
    },
    {
      title: 'Avg Latency',
      value: `${avgDurationMs}ms`,
      subtitle: 'End-to-end multi-agent duration',
      icon: Clock,
      color: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-500/10',
      border: 'border-amber-500/20',
      badge: 'Real-Time',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
      {cards.map((card, i) => {
        const Icon = card.icon;
        return (
          <div
            key={i}
            className={`p-5 rounded-2xl bg-surface border ${card.border} hover:border-primary-500/40 transition-all duration-200 shadow-md relative overflow-hidden group`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold text-text-sub uppercase tracking-wider">
                  {card.title}
                </p>
                <h3 className="text-2xl font-bold text-text-main mt-2 tracking-tight group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                  {card.value}
                </h3>
              </div>
              <div className={`p-3 rounded-xl ${card.bg} ${card.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-surface-border flex items-center justify-between text-xs text-text-sub">
              <span className="truncate max-w-[150px]">{card.subtitle}</span>
              <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-surface-card border border-surface-border text-text-main font-semibold">
                {card.badge}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
