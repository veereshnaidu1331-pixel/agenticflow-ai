import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { 
  Sparkles, 
  Send, 
  Layers, 
  Play, 
  Save, 
  ArrowRight, 
  RefreshCw, 
  Zap, 
  Bot, 
  CheckCircle2, 
  Compass,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal
} from 'lucide-react';
import AppShell from '../../components/AppShell/AppShell';
import WorkflowCanvas from '../../components/WorkflowCanvas/WorkflowCanvas';
import WorkflowToolbar from '../../components/WorkflowCanvas/Toolbar';
import NodeConfigPanel from '../../components/NodeConfigPanel/NodeConfigPanel';
import { useWorkflowStore } from '../../store/workflowStore';

const PROMPT_PRESETS = [
  {
    tag: 'Support & Alerts',
    title: 'Customer Email Sentiment & Slack Escalation',
    prompt: 'When an incoming email arrives in Gmail, analyze sentiment with AI. If negative, immediately post a high-priority alert to Slack #engineering-alerts and notify the team.',
  },
  {
    tag: 'Scheduled Digest',
    title: 'Daily Executive Digest & Sheets Audit',
    prompt: 'Run on a daily morning schedule at 9:00 AM, summarize unread alerts and system logs with AI, append the summary row to Google Sheets, and dispatch a Discord webhook notification.',
  },
  {
    tag: 'Ticket Triage',
    title: 'Multi-Step Support Ticket Triage',
    prompt: 'Receive a webhook payload from support ticket, classify into categories (Billing, Technical, Incident), send a confirmation Gmail to user, and log audit metrics to Google Sheets.',
  },
];

export default function WorkflowBuilderPage() {
  const router = useRouter();
  const [prompt, setPrompt] = useState('');
  const [isPromptBarExpanded, setIsPromptBarExpanded] = useState(true);
  const isGenerating = useWorkflowStore((state) => state.isGenerating);
  const generateFromPrompt = useWorkflowStore((state) => state.generateFromPrompt);
  const activeWorkflow = useWorkflowStore((state) => state.activeWorkflow);
  const nodes = useWorkflowStore((state) => state.nodes);
  const selectedNode = useWorkflowStore((state) => state.selectedNode);
  const [generatedSource, setGeneratedSource] = useState(null);
  const [generationError, setGenerationError] = useState(null);

  const handleGenerate = async (targetPrompt) => {
    const p = targetPrompt || prompt;
    if (!p.trim()) return;

    setGenerationError(null);
    try {
      const result = await generateFromPrompt(p);
      setGeneratedSource(result.generatorSource || 'Deterministic Rule Engine');
    } catch (err) {
      setGenerationError(err.message || 'Generation failed');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      handleGenerate();
    }
  };

  const handleExecuteSuccess = (executionId) => {
    router.push(`/executions/${executionId}`);
  };

  return (
    <AppShell
      title="AI Prompt Workflow Builder"
      subtitle="Synthesize visual operation graphs from natural language instructions"
      hideHeader={true}
    >
      <div className="flex flex-col h-full bg-background overflow-hidden transition-colors">
        {/* Top Workflow Toolbar */}
        <WorkflowToolbar onExecuteSuccess={handleExecuteSuccess} isBuilderMode={true} />

        {/* Horizontal Natural Language Prompt Section */}
        <div className="w-full bg-surface border-b border-surface-border shadow-md z-20 transition-all">
          {/* Main Horizontal Prompt Input Bar */}
          <div className="px-6 py-3.5">
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
              {/* Left Brand Badge */}
              <div className="flex items-center justify-between lg:justify-start gap-2.5 shrink-0">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-gradient-to-tr from-primary-600 to-accent-cyan text-white shadow-md shadow-primary-500/20">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-text-main flex items-center gap-1.5">
                      <span>Natural Language Prompt</span>
                      {generatedSource && (
                        <span className="text-[10px] font-mono px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                          {generatedSource}
                        </span>
                      )}
                    </h3>
                    <p className="text-[10px] text-text-sub hidden sm:block">
                      Describe your automation directives to generate a visual graph
                    </p>
                  </div>
                </div>

                {/* Mobile Expand / Collapse Button */}
                <button
                  type="button"
                  onClick={() => setIsPromptBarExpanded(!isPromptBarExpanded)}
                  className="lg:hidden p-1.5 rounded-lg text-text-sub hover:text-text-main hover:bg-surface-card"
                >
                  {isPromptBarExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>

              {/* Center Input Form */}
              <div className="flex-1 flex items-center gap-2">
                <div className="relative flex-1">
                  <textarea
                    rows={isPromptBarExpanded ? 2 : 1}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="e.g. When an incoming email arrives in Gmail, analyze sentiment with AI, if negative post high-priority alert to Slack #engineering-alerts..."
                    className="w-full px-3.5 py-2 bg-surface-card border border-surface-border rounded-xl text-xs text-text-main placeholder-text-sub focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all resize-none shadow-inner leading-relaxed"
                  />
                </div>

                {/* Generate Button */}
                <button
                  type="button"
                  onClick={() => handleGenerate()}
                  disabled={isGenerating || !prompt.trim()}
                  className="px-5 py-2.5 bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-lg shadow-primary-600/30 hover:shadow-primary-600/50 transition-all flex items-center gap-2 shrink-0 active:scale-95 self-stretch lg:self-auto justify-center"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Synthesizing...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-accent-cyan" />
                      <span>Generate Graph</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Error message */}
            {generationError && (
              <div className="mt-2 p-2 bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs rounded-lg">
                {generationError}
              </div>
            )}

            {/* Horizontal Example Templates & Presets (Pills) */}
            {isPromptBarExpanded && (
              <div className="mt-2.5 pt-2.5 border-t border-surface-border flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-semibold text-text-sub uppercase tracking-wider flex items-center gap-1 shrink-0 mr-1">
                  <Compass className="w-3 h-3 text-primary-500" />
                  <span>Templates:</span>
                </span>

                {PROMPT_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setPrompt(preset.prompt);
                      handleGenerate(preset.prompt);
                    }}
                    className="px-3 py-1 rounded-lg bg-surface-card hover:bg-surface border border-surface-border hover:border-primary-500/40 text-[11px] text-text-sub hover:text-text-main transition-all flex items-center gap-1.5 shadow-sm group"
                  >
                    <span className="font-semibold text-primary-600 dark:text-primary-400 group-hover:underline">
                      {preset.tag}:
                    </span>
                    <span className="truncate max-w-[200px] sm:max-w-xs">{preset.title}</span>
                    <ArrowRight className="w-3 h-3 text-text-sub group-hover:text-primary-500 transition-colors shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Main Canvas Area (Full Width Horizontal Real Estate) */}
        <div className="flex-1 flex overflow-hidden relative">
          <div className="flex-1 h-full relative">
            <WorkflowCanvas />
          </div>

          {/* Right Config Inspector (When Node is Selected) */}
          {selectedNode && <NodeConfigPanel />}
        </div>
      </div>
    </AppShell>
  );
}
