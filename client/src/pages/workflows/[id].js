import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import AppShell from '../../components/AppShell/AppShell';
import WorkflowCanvas from '../../components/WorkflowCanvas/WorkflowCanvas';
import WorkflowToolbar from '../../components/WorkflowCanvas/Toolbar';
import NodePalette from '../../components/NodePalette/NodePalette';
import NodeConfigPanel from '../../components/NodeConfigPanel/NodeConfigPanel';
import { useWorkflowStore } from '../../store/workflowStore';
import api from '../../services/api';

export default function WorkflowEditorPage() {
  const router = useRouter();
  const { id } = router.query;
  const loadWorkflow = useWorkflowStore((state) => state.loadWorkflow);
  const selectedNode = useWorkflowStore((state) => state.selectedNode);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!id) return;

    const fetchWorkflow = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.get(`/workflows/${id}`);
        if (res.success && res.data) {
          loadWorkflow(res.data);
        }
      } catch (err) {
        setError(err.message || 'Failed to load workflow.');
      } finally {
        setLoading(false);
      }
    };

    fetchWorkflow();
  }, [id, loadWorkflow]);

  const handleExecuteSuccess = (executionId) => {
    router.push(`/executions/${executionId}`);
  };

  if (loading) {
    return (
      <AppShell title="Workflow Editor" hideHeader={true}>
        <div className="h-full flex items-center justify-center bg-background">
          <div className="text-center">
            <div className="w-8 h-8 border-3 border-primary-500/20 border-t-primary-500 rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs font-mono text-slate-400">Loading Workflow Canvas...</p>
          </div>
        </div>
      </AppShell>
    );
  }

  if (error) {
    return (
      <AppShell title="Workflow Editor" hideHeader={true}>
        <div className="h-full flex items-center justify-center bg-background p-6">
          <div className="max-w-md p-6 rounded-2xl bg-surface border border-rose-500/30 text-center">
            <h4 className="text-sm font-bold text-rose-400 mb-2">Error Loading Workflow</h4>
            <p className="text-xs text-slate-400 mb-4">{error}</p>
            <button
              onClick={() => router.push('/workflows')}
              className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 hover:bg-slate-800"
            >
              Back to Workflows
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title="Workflow Editor" hideHeader={true}>
      <div className="flex flex-col h-full bg-background overflow-hidden">
        {/* Top Action Bar */}
        <WorkflowToolbar onExecuteSuccess={handleExecuteSuccess} />

        {/* 3-Column Layout: Left Palette, Center React Flow Canvas, Right Inspector */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Node Palette */}
          <NodePalette />

          {/* Center Canvas */}
          <div className="flex-1 h-full relative">
            <WorkflowCanvas />
          </div>

          {/* Right Inspector */}
          {selectedNode && <NodeConfigPanel />}
        </div>
      </div>
    </AppShell>
  );
}
