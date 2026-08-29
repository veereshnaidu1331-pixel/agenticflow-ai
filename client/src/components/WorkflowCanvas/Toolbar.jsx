import React, { useState } from 'react';
import { Play, Save, Check, RefreshCw, Layers, Sparkles, Tag, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useWorkflowStore } from '../../store/workflowStore';
import ThemeToggle from '../UI/ThemeToggle';

export default function WorkflowToolbar({ onExecuteSuccess, isBuilderMode = false }) {
  const activeWorkflow = useWorkflowStore((state) => state.activeWorkflow);
  const isSaving = useWorkflowStore((state) => state.isSaving);
  const isExecuting = useWorkflowStore((state) => state.isExecuting);
  const saveWorkflow = useWorkflowStore((state) => state.saveWorkflow);
  const executeActiveWorkflow = useWorkflowStore((state) => state.executeActiveWorkflow);

  const [workflowName, setWorkflowName] = useState(activeWorkflow?.name || 'Untitled Automation');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const handleSave = async () => {
    try {
      setErrorMessage(null);
      await saveWorkflow({ name: workflowName });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
    } catch (err) {
      setErrorMessage(err.message || 'Failed to save');
    }
  };

  const handleExecute = async () => {
    try {
      setErrorMessage(null);
      await saveWorkflow({ name: workflowName });
      const execId = await executeActiveWorkflow();
      if (onExecuteSuccess) {
        onExecuteSuccess(execId);
      }
    } catch (err) {
      setErrorMessage(err.message || 'Execution initiation failed');
    }
  };

  return (
    <div className="h-16 bg-surface/90 backdrop-blur-md border-b border-surface-border px-6 flex items-center justify-between z-10 transition-colors">
      {/* Left: Back & Title input */}
      <div className="flex items-center gap-4">
        <Link
          href="/workflows"
          className="p-2 rounded-lg bg-surface border border-surface-border text-text-sub hover:text-text-main hover:bg-surface-card transition-colors"
          title="Back to workflows"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <div>
          <div className="flex items-center gap-2.5">
            <input
              type="text"
              value={workflowName}
              onChange={(e) => setWorkflowName(e.target.value)}
              placeholder="Workflow Title..."
              className="text-base font-semibold text-text-main bg-transparent border-b border-transparent hover:border-surface-border focus:border-primary-500 focus:outline-none px-1 py-0.5 transition-colors"
            />
            {activeWorkflow?.version && (
              <span className="text-[10px] font-mono px-2 py-0.5 bg-surface-card border border-surface-border text-text-sub rounded-full">
                v{activeWorkflow.version}
              </span>
            )}
          </div>
          <p className="text-xs text-text-sub px-1 truncate max-w-md">
            {activeWorkflow?.description || 'Agentic multi-step automated execution graph'}
          </p>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-3">
        {errorMessage && (
          <span className="text-xs text-rose-500 bg-rose-500/10 border border-rose-500/30 px-3 py-1.5 rounded-lg max-w-xs truncate">
            {errorMessage}
          </span>
        )}

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* Save Button */}
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2 px-4 py-2 bg-surface hover:bg-surface-card disabled:opacity-50 text-text-main border border-surface-border rounded-lg text-xs font-semibold transition-all shadow-sm"
        >
          {isSaving ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-text-sub" />
          ) : saveSuccess ? (
            <Check className="w-3.5 h-3.5 text-emerald-500" />
          ) : (
            <Save className="w-3.5 h-3.5 text-text-sub" />
          )}
          <span>{isSaving ? 'Saving...' : saveSuccess ? 'Saved' : 'Save Workflow'}</span>
        </button>

        {/* Execute Button */}
        <button
          onClick={handleExecute}
          disabled={isExecuting || isSaving}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition-all shadow-lg shadow-primary-600/30 hover:shadow-primary-600/50 active:scale-95"
        >
          {isExecuting ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
          ) : (
            <Play className="w-3.5 h-3.5 fill-white text-white" />
          )}
          <span>{isExecuting ? 'Running Agents...' : 'Run Workflow'}</span>
        </button>
      </div>
    </div>
  );
}
