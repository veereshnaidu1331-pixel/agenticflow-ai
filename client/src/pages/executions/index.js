import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  PlayCircle, 
  GitMerge, 
  Clock, 
  CheckCircle2, 
  AlertOctagon, 
  RefreshCw, 
  ExternalLink, 
  Filter, 
  Search, 
  Activity 
} from 'lucide-react';
import AppShell from '../../components/AppShell/AppShell';
import api from '../../services/api';

export default function ExecutionsListPage() {
  const [executions, setExecutions] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchExecutions = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;

      const res = await api.get('/executions', { params });
      if (res.success && res.data) {
        setExecutions(res.data.items || []);
        setTotal(res.data.total || 0);
      }
    } catch (e) {
      console.warn('Failed to fetch executions:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExecutions();
    const interval = setInterval(fetchExecutions, 5000);
    return () => clearInterval(interval);
  }, [statusFilter]);

  return (
    <AppShell
      title="Execution Audits & Logs"
      subtitle="Historical timeline records and active execution runs across all workflows"
      actions={
        <button
          onClick={fetchExecutions}
          className="p-2 rounded-xl bg-surface border border-surface-border text-text-sub hover:text-text-main transition-colors shadow-sm"
          title="Refresh List"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      }
    >
      <div className="p-8 max-w-7xl mx-auto space-y-6">
        {/* Status Filters */}
        <div className="flex items-center justify-between bg-surface border border-surface-border p-4 rounded-2xl transition-colors">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-text-sub mr-2" />
            {['all', 'COMPLETED', 'RUNNING', 'FAILED', 'PAUSED', 'CANCELLED'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase font-mono transition-all ${
                  statusFilter === st
                    ? 'bg-primary-500/20 text-primary-700 dark:text-primary-300 border border-primary-500/40 shadow-sm'
                    : 'text-text-sub hover:text-text-main hover:bg-surface-card'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <span className="text-xs font-mono text-text-sub">{total} runs recorded</span>
        </div>

        {/* Executions Table */}
        <div className="bg-surface border border-surface-border rounded-2xl shadow-xl overflow-hidden transition-colors">
          {loading && executions.length === 0 ? (
            <div className="py-20 text-center text-xs text-text-sub">Loading execution records...</div>
          ) : executions.length === 0 ? (
            <div className="text-center py-20 px-4">
              <div className="w-12 h-12 rounded-full bg-surface-card border border-surface-border flex items-center justify-center mx-auto mb-3 text-text-sub">
                <PlayCircle className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-text-main">No executions found</h4>
              <p className="text-xs text-text-sub mt-1 mb-4">
                Run a workflow from the editor or builder to generate an execution audit trail.
              </p>
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-surface-border bg-surface-card/50 text-text-sub uppercase tracking-wider font-semibold text-[10px]">
                  <th className="py-3.5 pl-6">Workflow Title</th>
                  <th className="py-3.5">Status</th>
                  <th className="py-3.5">Current Step</th>
                  <th className="py-3.5">Execution Latency</th>
                  <th className="py-3.5">Retries</th>
                  <th className="py-3.5">Timestamp</th>
                  <th className="py-3.5 text-right pr-6">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border/60">
                {executions.map((exec) => {
                  const id = exec._id || exec.id;
                  const status = exec.status;
                  const isComplete = status === 'COMPLETED';
                  const isFailed = status === 'FAILED';
                  const isRunning = status === 'RUNNING' || status === 'RETRYING';
                  const isPaused = status === 'PAUSED';

                  return (
                    <tr key={id} className="hover:bg-surface-card/60 transition-colors">
                      <td className="py-4 pl-6 font-medium text-text-main">
                        <div className="flex items-center gap-2.5">
                          <GitMerge className="w-4 h-4 text-primary-500 shrink-0" />
                          <span className="truncate max-w-[200px] font-semibold">
                            {exec.workflowSnapshot?.name || 'Automated Pipeline'}
                          </span>
                        </div>
                      </td>
                      <td className="py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase font-mono ${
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
                      </td>
                      <td className="py-4 font-mono text-text-sub">
                        {exec.currentNode || (isComplete ? 'Complete' : '—')}
                      </td>
                      <td className="py-4 font-mono text-text-sub">
                        {exec.duration ? `${exec.duration}ms` : 'Running...'}
                      </td>
                      <td className="py-4 font-mono text-text-sub">
                        {exec.retryCount || 0}
                      </td>
                      <td className="py-4 text-text-sub font-mono text-[11px]">
                        {new Date(exec.startTime).toLocaleString()}
                      </td>
                      <td className="py-4 text-right pr-6">
                        <Link
                          href={`/executions/${id}`}
                          className="px-3 py-1.5 rounded-lg bg-surface-card border border-surface-border hover:border-primary-500/40 text-text-main hover:text-primary-600 dark:hover:text-primary-300 transition-colors inline-flex items-center gap-1.5 text-xs font-semibold"
                        >
                          <span>Timeline</span>
                          <ExternalLink className="w-3 h-3" />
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
    </AppShell>
  );
}
