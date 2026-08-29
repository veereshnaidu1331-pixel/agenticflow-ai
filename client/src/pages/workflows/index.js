import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { 
  GitMerge, 
  Plus, 
  Sparkles, 
  Play, 
  Copy, 
  Trash2, 
  Edit3, 
  Search, 
  Tag, 
  Clock, 
  Layers,
  ArrowRight,
  ExternalLink
} from 'lucide-react';
import AppShell from '../../components/AppShell/AppShell';
import api from '../../services/api';

export default function WorkflowsListPage() {
  const router = useRouter();
  const [workflows, setWorkflows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [actionError, setActionError] = useState(null);

  const fetchWorkflows = async () => {
    try {
      setLoading(true);
      const params = {};
      if (searchTerm) params.search = searchTerm;
      if (statusFilter !== 'all') params.status = statusFilter;

      const res = await api.get('/workflows', { params });
      if (res.success && res.data) {
        setWorkflows(res.data.items || []);
        setTotal(res.data.total || 0);
      }
    } catch (e) {
      console.warn('Failed to fetch workflows:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkflows();
  }, [searchTerm, statusFilter]);

  const handleDuplicate = async (id) => {
    try {
      const res = await api.post(`/workflows/${id}/duplicate`);
      if (res.success) {
        fetchWorkflows();
      }
    } catch (err) {
      setActionError(err.message || 'Duplication failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this workflow?')) return;
    try {
      const res = await api.delete(`/workflows/${id}`);
      if (res.success) {
        fetchWorkflows();
      }
    } catch (err) {
      setActionError(err.message || 'Deletion failed');
    }
  };

  const handleExecute = async (id) => {
    try {
      const res = await api.post(`/workflows/${id}/execute`, {});
      if (res.success && res.data?.executionId) {
        router.push(`/executions/${res.data.executionId}`);
      }
    } catch (err) {
      setActionError(err.message || 'Execution initiation failed');
    }
  };

  return (
    <AppShell
      title="Automation Workflows"
      subtitle="Manage, configure, and orchestrate visual execution pipelines"
      actions={
        <div className="flex items-center gap-3">
          <Link
            href="/workflows/builder"
            className="flex items-center gap-2 px-3.5 py-2 bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-primary-600/20 transition-all active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5 text-accent-cyan" />
            <span>AI Prompt Generator</span>
          </Link>
          <button
            onClick={async () => {
              const res = await api.post('/workflows', {
                name: 'New Custom Automation',
                description: 'Custom multi-step operator pipeline',
                nodes: [
                  {
                    id: 'node_1',
                    type: 'trigger',
                    position: { x: 250, y: 150 },
                    data: { label: 'Webhook Entrypoint', category: 'Trigger', action: 'webhook_receive', config: {} },
                  },
                ],
                edges: [],
              });
              if (res.success && res.data) {
                router.push(`/workflows/${res.data._id || res.data.id}`);
              }
            }}
            className="flex items-center gap-2 px-3.5 py-2 bg-surface hover:bg-surface-card border border-surface-border text-text-main rounded-xl text-xs font-semibold transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Blank Canvas</span>
          </button>
        </div>
      }
    >
      <div className="p-8 max-w-7xl mx-auto space-y-6">
        {/* Filters and search bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-surface border border-surface-border p-4 rounded-2xl transition-colors">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-sub" />
            <input
              type="text"
              placeholder="Search workflows by title or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-surface-card border border-surface-border rounded-xl text-text-main placeholder-text-sub focus:outline-none focus:border-primary-500 transition-colors"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {['all', 'active', 'draft', 'paused'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                  statusFilter === status
                    ? 'bg-primary-500/20 text-primary-700 dark:text-primary-300 border border-primary-500/40 shadow-sm'
                    : 'text-text-sub hover:text-text-main hover:bg-surface-card'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {actionError && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs rounded-xl">
            {actionError}
          </div>
        )}

        {/* Workflows Grid */}
        {loading && workflows.length === 0 ? (
          <div className="py-20 text-center text-xs text-text-sub">Loading automation workflows...</div>
        ) : workflows.length === 0 ? (
          <div className="bg-surface border border-surface-border rounded-2xl p-12 text-center max-w-lg mx-auto transition-colors">
            <div className="w-12 h-12 rounded-full bg-surface-card border border-surface-border flex items-center justify-center mx-auto mb-3 text-text-sub">
              <GitMerge className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-text-main">No workflows found</h4>
            <p className="text-xs text-text-sub mt-1 mb-6">
              Create a new automated workflow from scratch or generate one with natural language via the AI prompt builder.
            </p>
            <Link
              href="/workflows/builder"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-primary-600/20 transition-all"
            >
              <Sparkles className="w-3.5 h-3.5 text-accent-cyan" />
              <span>Launch AI Prompt Builder</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {workflows.map((wf) => {
              const id = wf._id || wf.id;
              const nodeCount = wf.nodes?.length || 0;
              const edgeCount = wf.edges?.length || 0;

              return (
                <div
                  key={id}
                  className="bg-surface border border-surface-border hover:border-primary-500/40 rounded-2xl p-6 shadow-md hover:shadow-xl flex flex-col justify-between transition-all duration-200 group"
                >
                  <div>
                    {/* Card Header */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="p-2.5 rounded-xl bg-primary-500/10 border border-primary-500/20 text-primary-600 dark:text-primary-400 shrink-0">
                          <GitMerge className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-text-main group-hover:text-primary-600 dark:group-hover:text-primary-300 transition-colors truncate">
                            {wf.name}
                          </h4>
                          <span className="text-[10px] text-text-sub font-mono">v{wf.version || 1}</span>
                        </div>
                      </div>

                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono ${
                          wf.status === 'active'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                            : 'bg-surface-card text-text-sub border border-surface-border'
                        }`}
                      >
                        {wf.status || 'draft'}
                      </span>
                    </div>

                    <p className="text-xs text-text-sub line-clamp-2 leading-relaxed mb-4">
                      {wf.description || 'Custom multi-step automated execution graph.'}
                    </p>

                    {/* Stats & Tags */}
                    <div className="flex items-center gap-3 text-xs text-text-sub font-mono mb-4 pt-3 border-t border-surface-border">
                      <span className="flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-text-sub" />
                        <span>{nodeCount} steps</span>
                      </span>
                      <span>&bull;</span>
                      <span>{edgeCount} links</span>
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="pt-4 border-t border-surface-border flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <Link
                        href={`/workflows/${id}`}
                        className="p-2 rounded-lg bg-surface-card border border-surface-border text-text-main hover:bg-surface transition-colors text-xs flex items-center gap-1.5 font-medium"
                        title="Edit Canvas"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Editor</span>
                      </Link>
                      <button
                        onClick={() => handleDuplicate(id)}
                        className="p-2 rounded-lg bg-surface-card border border-surface-border text-text-sub hover:text-text-main hover:bg-surface transition-colors"
                        title="Duplicate"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(id)}
                        className="p-2 rounded-lg bg-surface-card border border-surface-border text-text-sub hover:text-rose-500 hover:bg-surface transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      onClick={() => handleExecute(id)}
                      className="px-3.5 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-lg text-xs font-semibold shadow-md shadow-primary-600/20 transition-all flex items-center gap-1.5 active:scale-95"
                    >
                      <Play className="w-3 h-3 fill-white" />
                      <span>Run</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
