import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Plus, 
  Sparkles, 
  Play, 
  GitMerge, 
  ArrowRight, 
  Activity, 
  CheckCircle2, 
  AlertOctagon, 
  Clock, 
  ExternalLink,
  Layers
} from 'lucide-react';
import AppShell from '../components/AppShell/AppShell';
import MetricGrid from '../components/MetricGrid/MetricGrid';
import api from '../services/api';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await api.get('/workflows/dashboard');
      if (res.success && res.data) {
        setData(res.data);
      }
    } catch (e) {
      console.warn('Dashboard fetch error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const metrics = data?.metrics || {};
  const recentExecutions = data?.recentExecutions || [];
  const recentActivity = data?.recentActivity || [];

  return (
    <AppShell
      title="Operator Console"
      subtitle="Autonomous AI Operations & Multi-Agent Mesh Monitor"
      actions={
        <div className="flex items-center gap-3">
          <Link
            href="/workflows/builder"
            className="flex items-center gap-2 px-3.5 py-2 bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-primary-600/20 transition-all active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5 text-accent-cyan" />
            <span>AI Prompt Builder</span>
          </Link>
          <Link
            href="/workflows"
            className="flex items-center gap-2 px-3.5 py-2 bg-surface hover:bg-surface-card border border-surface-border text-text-main rounded-xl text-xs font-semibold transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Manual Flow</span>
          </Link>
        </div>
      }
    >
      <div className="p-8 max-w-7xl mx-auto space-y-8">
        {/* Metric Grid */}
        <MetricGrid metrics={metrics} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Executions (2 Columns) */}
          <div className="lg:col-span-2 bg-surface border border-surface-border rounded-2xl p-6 shadow-xl flex flex-col transition-colors">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <Play className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                <h3 className="text-sm font-bold text-text-main">Recent Workflow Executions</h3>
              </div>
              <Link
                href="/executions"
                className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1 transition-colors"
              >
                <span>View All Runs</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="flex-1 overflow-x-auto">
              {loading && recentExecutions.length === 0 ? (
                <div className="py-12 text-center text-xs text-text-sub">Loading execution runs...</div>
              ) : recentExecutions.length === 0 ? (
                <div className="text-center py-16 px-4">
                  <div className="w-12 h-12 rounded-full bg-surface-card border border-surface-border flex items-center justify-center mx-auto mb-3 text-text-sub">
                    <Activity className="w-6 h-6" />
                  </div>
                  <p className="text-xs font-semibold text-text-main">No execution runs recorded yet</p>
                  <p className="text-[11px] text-text-sub mt-1 max-w-sm mx-auto">
                    Generate a workflow from the AI Prompt Builder and click "Run Workflow" to trigger the multi-agent chain.
                  </p>
                  <Link
                    href="/workflows/builder"
                    className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-primary-500/10 hover:bg-primary-500/20 border border-primary-500/30 text-primary-600 dark:text-primary-300 rounded-xl text-xs font-semibold transition-all"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-accent-cyan" />
                    <span>Create First Automation</span>
                  </Link>
                </div>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-surface-border text-text-sub uppercase tracking-wider font-semibold text-[10px]">
                      <th className="pb-3 pl-2">Workflow</th>
                      <th className="pb-3">Status</th>
                      <th className="pb-3">Duration</th>
                      <th className="pb-3">Retries</th>
                      <th className="pb-3">Started</th>
                      <th className="pb-3 text-right pr-2">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-border/60">
                    {recentExecutions.map((exec) => {
                      const id = exec._id || exec.id;
                      const status = exec.status;
                      const isComplete = status === 'COMPLETED';
                      const isFailed = status === 'FAILED';
                      const isRunning = status === 'RUNNING' || status === 'RETRYING';

                      return (
                        <tr key={id} className="hover:bg-surface-card/60 transition-colors">
                          <td className="py-3 pl-2 font-medium text-text-main">
                            <div className="flex items-center gap-2">
                              <GitMerge className="w-3.5 h-3.5 text-text-sub shrink-0" />
                              <span className="truncate max-w-[180px]">
                                {exec.workflowSnapshot?.name || 'Automated Pipeline'}
                              </span>
                            </div>
                          </td>
                          <td className="py-3">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono ${
                                isComplete
                                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                                  : isFailed
                                  ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30'
                                  : isRunning
                                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 animate-pulse'
                                  : 'bg-surface-card text-text-sub border border-surface-border'
                              }`}
                            >
                              {status}
                            </span>
                          </td>
                          <td className="py-3 font-mono text-text-sub">
                            {exec.duration ? `${exec.duration}ms` : 'In progress...'}
                          </td>
                          <td className="py-3 font-mono text-text-sub">
                            {exec.retryCount || 0}
                          </td>
                          <td className="py-3 text-text-sub font-mono text-[11px]">
                            {new Date(exec.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </td>
                          <td className="py-3 text-right pr-2">
                            <Link
                              href={`/executions/${id}`}
                              className="p-1.5 rounded-lg bg-surface-card border border-surface-border hover:border-primary-500/40 text-text-sub hover:text-primary-600 dark:hover:text-primary-300 transition-colors inline-block"
                              title="Inspect Timeline"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Real-time Agent Activity Feed (1 Column) */}
          <div className="bg-surface border border-surface-border rounded-2xl p-6 shadow-xl flex flex-col transition-colors">
            <div className="flex items-center gap-2.5 mb-5">
              <Activity className="w-4 h-4 text-accent-cyan" />
              <h3 className="text-sm font-bold text-text-main">Live Agent Telemetry Feed</h3>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3.5 max-h-[380px] pr-1">
              {recentActivity.length === 0 ? (
                <div className="text-center py-16 px-4">
                  <p className="text-xs font-semibold text-text-main">Mesh Idle</p>
                  <p className="text-[11px] text-text-sub mt-1">
                    Agent event logs from Planner, Execution, Validation, and Recovery will stream here.
                  </p>
                </div>
              ) : (
                recentActivity.map((log, i) => {
                  const agentColors = {
                    planner: 'text-sky-600 dark:text-sky-400 border-sky-500/30 bg-sky-500/10',
                    execution: 'text-indigo-600 dark:text-indigo-400 border-indigo-500/30 bg-indigo-500/10',
                    validation: 'text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
                    recovery: 'text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/10',
                    monitoring: 'text-violet-600 dark:text-violet-400 border-violet-500/30 bg-violet-500/10',
                  };

                  return (
                    <div
                      key={i}
                      className="p-3 rounded-xl bg-surface-card border border-surface-border text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-[9px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider font-mono ${
                            agentColors[log.agent] || 'text-text-sub border-surface-border bg-surface'
                          }`}
                        >
                          {log.agent}
                        </span>
                        <span className="text-[10px] text-text-sub font-mono">
                          {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-[11px] text-text-main leading-snug">
                        {log.message}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
