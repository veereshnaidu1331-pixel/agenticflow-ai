import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { 
  Play, 
  Pause, 
  Square, 
  ArrowLeft, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  AlertOctagon, 
  Clock, 
  Layers, 
  Cpu, 
  ShieldCheck, 
  Activity, 
  Code, 
  CheckCheck,
  Terminal
} from 'lucide-react';
import AppShell from '../../components/AppShell/AppShell';
import api from '../../services/api';
import { joinExecution } from '../../services/socket';

const AGENT_BADGE_STYLES = {
  planner: {
    bg: 'bg-sky-500/10',
    border: 'border-sky-500/30',
    text: 'text-sky-600 dark:text-sky-400',
    icon: Layers,
    label: 'Planner Agent',
  },
  execution: {
    bg: 'bg-indigo-500/10',
    border: 'border-indigo-500/30',
    text: 'text-indigo-600 dark:text-indigo-400',
    icon: Cpu,
    label: 'Execution Agent',
  },
  validation: {
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    text: 'text-emerald-600 dark:text-emerald-400',
    icon: ShieldCheck,
    label: 'Validation Agent',
  },
  recovery: {
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    text: 'text-amber-600 dark:text-amber-400',
    icon: AlertTriangle,
    label: 'Recovery Agent',
  },
  monitoring: {
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/30',
    text: 'text-violet-600 dark:text-violet-400',
    icon: Activity,
    label: 'Monitoring Agent',
  },
};

export default function ExecutionTimelinePage() {
  const router = useRouter();
  const { id } = router.query;

  const [execution, setExecution] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('timeline'); // 'timeline' | 'outputs' | 'snapshot'
  const [controlLoading, setControlLoading] = useState(false);

  const fetchTimeline = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const res = await api.get(`/executions/${id}/timeline`);
      if (res.success && res.data) {
        setExecution(res.data.execution);
        setTimeline(res.data.timeline || []);
      }
    } catch (e) {
      console.warn('Failed to load timeline:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!id) return;
    fetchTimeline();

    // Connect to WebSocket room for live streaming updates
    const leaveRoom = joinExecution(id, (newLog) => {
      setTimeline((prev) => {
        if (prev.some((p) => (p._id || p.id) === (newLog._id || newLog.id))) {
          return prev;
        }
        return [...prev, newLog];
      });

      if (newLog.agent === 'monitoring') {
        api.get(`/executions/${id}`).then((res) => {
          if (res.success && res.data) {
            setExecution(res.data);
          }
        }).catch(() => {});
      }
    });

    return leaveRoom;
  }, [id]);

  const handlePause = async () => {
    try {
      setControlLoading(true);
      await api.post(`/executions/${id}/pause`);
      fetchTimeline();
    } catch (e) {
      alert(e.message || 'Pause failed');
    } finally {
      setControlLoading(false);
    }
  };

  const handleResume = async () => {
    try {
      setControlLoading(true);
      await api.post(`/executions/${id}/resume`);
      fetchTimeline();
    } catch (e) {
      alert(e.message || 'Resume failed');
    } finally {
      setControlLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Cancel this running execution?')) return;
    try {
      setControlLoading(true);
      await api.post(`/executions/${id}/cancel`);
      fetchTimeline();
    } catch (e) {
      alert(e.message || 'Cancel failed');
    } finally {
      setControlLoading(false);
    }
  };

  const status = execution?.status || 'PENDING';
  const isRunning = status === 'RUNNING' || status === 'RETRYING';
  const isPaused = status === 'PAUSED';
  const isComplete = status === 'COMPLETED';
  const isFailed = status === 'FAILED';

  return (
    <AppShell
      title="Live Execution Inspector"
      subtitle={`Run ID: ${id || 'Loading...'}`}
      actions={
        <div className="flex items-center gap-3">
          <Link
            href="/executions"
            className="p-2 rounded-xl bg-surface border border-surface-border text-text-sub hover:text-text-main transition-colors"
            title="Back to executions"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>

          {/* Pause / Resume Controls */}
          {isRunning && (
            <button
              onClick={handlePause}
              disabled={controlLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/30 rounded-xl text-xs font-semibold transition-all"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>Pause Run</span>
            </button>
          )}

          {isPaused && (
            <button
              onClick={handleResume}
              disabled={controlLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-semibold transition-all"
            >
              <Play className="w-3.5 h-3.5 fill-emerald-500 dark:fill-emerald-300" />
              <span>Resume Run</span>
            </button>
          )}

          {(isRunning || isPaused) && (
            <button
              onClick={handleCancel}
              disabled={controlLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-300 border border-rose-500/30 rounded-xl text-xs font-semibold transition-all"
            >
              <Square className="w-3.5 h-3.5" />
              <span>Cancel</span>
            </button>
          )}
        </div>
      }
    >
      <div className="p-8 max-w-6xl mx-auto space-y-6">
        {/* Execution Summary Bar */}
        <div className="p-6 rounded-2xl bg-surface border border-surface-border shadow-xl transition-colors">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-base font-bold text-text-main">
                  {execution?.workflowSnapshot?.name || 'Automated Pipeline Run'}
                </h2>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono ${
                    isComplete
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                      : isFailed
                      ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30'
                      : isRunning
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 animate-pulse'
                      : isPaused
                      ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30'
                      : 'bg-surface-card text-text-sub border border-surface-border'
                  }`}
                >
                  {status}
                </span>
              </div>
              <p className="text-xs text-text-sub mt-1">
                Triggered at {execution?.startTime ? new Date(execution.startTime).toLocaleString() : '—'}
              </p>
            </div>

            <div className="flex items-center gap-6 text-xs font-mono">
              <div>
                <span className="text-text-sub block text-[10px] uppercase">Latency</span>
                <span className="text-text-main font-bold">
                  {execution?.duration ? `${execution.duration}ms` : isRunning ? 'Streaming...' : '—'}
                </span>
              </div>
              <div>
                <span className="text-text-sub block text-[10px] uppercase">Retries</span>
                <span className="text-text-main font-bold">{execution?.retryCount || 0}</span>
              </div>
              <div>
                <span className="text-text-sub block text-[10px] uppercase">Events</span>
                <span className="text-text-main font-bold">{timeline.length}</span>
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 mt-6 pt-4 border-t border-surface-border">
            {[
              { id: 'timeline', label: '5-Agent Event Timeline', icon: Terminal },
              { id: 'outputs', label: 'Outputs & Payload Data', icon: Code },
              { id: 'snapshot', label: 'Workflow Snapshot', icon: Layers },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                    activeTab === tab.id
                      ? 'bg-primary-500/20 text-primary-700 dark:text-primary-300 border border-primary-500/40 shadow-sm'
                      : 'text-text-sub hover:text-text-main hover:bg-surface-card'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content 1: Live Agent Timeline */}
        {activeTab === 'timeline' && (
          <div className="bg-surface border border-surface-border rounded-2xl p-6 shadow-xl space-y-4 transition-colors">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-text-main flex items-center gap-2">
                <Terminal className="w-4 h-4 text-primary-500" />
                <span>Agentic Execution Stream</span>
              </h3>
              {isRunning && (
                <div className="flex items-center gap-2 text-xs font-mono text-emerald-600 dark:text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
                  <span>Socket.IO Live Streaming</span>
                </div>
              )}
            </div>

            <div className="space-y-3 pt-2">
              {timeline.length === 0 ? (
                <div className="py-12 text-center text-xs text-text-sub font-mono">
                  Connecting to agent runtime room...
                </div>
              ) : (
                timeline.map((event, idx) => {
                  const agentCfg = AGENT_BADGE_STYLES[event.agent] || AGENT_BADGE_STYLES.monitoring;
                  const Icon = agentCfg.icon;

                  const isError = event.level === 'error';
                  const isWarn = event.level === 'warning';
                  const isSuccess = event.level === 'success';

                  return (
                    <div
                      key={event._id || event.id || idx}
                      className="p-4 rounded-xl bg-surface-card border border-surface-border hover:border-slate-400 dark:hover:border-slate-700 transition-all flex items-start gap-3.5"
                    >
                      <div className={`p-2 rounded-lg ${agentCfg.bg} ${agentCfg.text} border ${agentCfg.border} shrink-0 mt-0.5`}>
                        <Icon className="w-4 h-4" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-bold uppercase font-mono px-2 py-0.5 rounded-full border ${agentCfg.border} ${agentCfg.bg} ${agentCfg.text}`}>
                              {agentCfg.label}
                            </span>
                            {event.nodeId && (
                              <span className="text-[10px] font-mono text-text-sub">
                                Node: {event.nodeId}
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] font-mono text-text-sub shrink-0">
                            {new Date(event.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </span>
                        </div>

                        <p className={`text-xs font-mono leading-relaxed ${
                          isError ? 'text-rose-600 dark:text-rose-400' : isWarn ? 'text-amber-600 dark:text-amber-300' : isSuccess ? 'text-emerald-600 dark:text-emerald-300' : 'text-text-main'
                        }`}>
                          {event.message}
                        </p>

                        {/* Metadata details if present */}
                        {event.metadata && Object.keys(event.metadata).length > 0 && (
                          <div className="mt-2 p-2 rounded-lg bg-surface border border-surface-border text-[11px] font-mono text-text-sub overflow-x-auto">
                            <pre>{JSON.stringify(event.metadata, null, 2)}</pre>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Tab Content 2: Outputs & Payload */}
        {activeTab === 'outputs' && (
          <div className="bg-surface border border-surface-border rounded-2xl p-6 shadow-xl space-y-6 transition-colors">
            <div>
              <h4 className="text-xs font-bold text-text-main uppercase tracking-wider mb-2">
                Step-by-Step Node Outputs
              </h4>
              <div className="p-4 rounded-xl bg-surface-card border border-surface-border font-mono text-xs text-text-main overflow-x-auto">
                <pre>{JSON.stringify(execution?.outputs || {}, null, 2)}</pre>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-text-main uppercase tracking-wider mb-2">
                Initial Execution Inputs
              </h4>
              <div className="p-4 rounded-xl bg-surface-card border border-surface-border font-mono text-xs text-text-main overflow-x-auto">
                <pre>{JSON.stringify(execution?.inputs || {}, null, 2)}</pre>
              </div>
            </div>

            {execution?.error && (
              <div>
                <h4 className="text-xs font-bold text-rose-500 uppercase tracking-wider mb-2">
                  Failure Diagnostics
                </h4>
                <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 font-mono text-xs text-rose-600 dark:text-rose-300 overflow-x-auto">
                  <pre>{JSON.stringify(execution.error, null, 2)}</pre>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab Content 3: Workflow Snapshot */}
        {activeTab === 'snapshot' && (
          <div className="bg-surface border border-surface-border rounded-2xl p-6 shadow-xl space-y-4 transition-colors">
            <h4 className="text-xs font-bold text-text-main uppercase tracking-wider">
              Immutable Runtime Graph Snapshot
            </h4>
            <div className="p-4 rounded-xl bg-surface-card border border-surface-border font-mono text-xs text-text-main overflow-x-auto max-h-[500px]">
              <pre>{JSON.stringify(execution?.workflowSnapshot || {}, null, 2)}</pre>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
