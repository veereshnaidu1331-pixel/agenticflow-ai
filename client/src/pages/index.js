import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { 
  Bot, 
  Sparkles, 
  GitMerge, 
  Zap, 
  ShieldCheck, 
  PlayCircle, 
  ArrowRight, 
  Layers, 
  Activity,
  CheckCircle2,
  Lock,
  Cpu
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import ThemeToggle from '../components/UI/ThemeToggle';

export default function LandingPage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoading = useAuthStore((state) => state.isLoading);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace('/dashboard');
    }
  }, [isAuthenticated, isLoading, router]);

  return (
    <div className="min-h-screen bg-background text-text-main flex flex-col selection:bg-primary-500 selection:text-white transition-colors">
      {/* Top Navbar */}
      <header className="h-20 border-b border-surface-border bg-surface/80 backdrop-blur-xl px-8 flex items-center justify-between sticky top-0 z-50 transition-colors">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-600 to-accent-cyan flex items-center justify-center shadow-lg shadow-primary-500/20">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-text-main block leading-none">
              Agentflow<span className="text-primary-600 dark:text-primary-400">_AI</span>
            </span>
            <span className="text-[10px] text-text-sub font-mono">Agentic Automation Platform</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <ThemeToggle />

          <Link
            href="/login"
            className="px-4 py-2 text-xs font-semibold text-text-sub hover:text-text-main transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-500 text-white text-xs font-semibold shadow-lg shadow-primary-600/30 hover:shadow-primary-600/50 transition-all active:scale-95 flex items-center gap-2"
          >
            <span>Launch Console</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative px-6 pt-24 pb-20 max-w-6xl mx-auto text-center flex-1 flex flex-col justify-center items-center">
        {/* Glow effect */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary-600/15 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-card border border-primary-500/30 text-primary-700 dark:text-primary-300 text-xs font-medium mb-8 backdrop-blur-md shadow-md">
          <Sparkles className="w-3.5 h-3.5 text-accent-cyan animate-pulse" />
          <span>Next-Gen Multi-Agent Orchestration Chain (5 Specialized Agents)</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-text-main max-w-4xl leading-[1.15]">
          Turn Natural Language into <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-600 via-accent-cyan to-indigo-500 dark:from-primary-400 dark:via-accent-cyan dark:to-indigo-300">Executable AI Operations</span>
        </h1>

        <p className="text-base sm:text-lg text-text-sub mt-6 max-w-2xl leading-relaxed">
          Describe an automation in plain English. Watch our AI synthesize a visual React Flow graph, then execute it autonomously through a cooperative 5-agent pipeline with live streaming, real third-party integrations, and fault recovery.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 mt-10">
          <Link
            href="/register"
            className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-500 hover:to-indigo-500 text-white text-sm font-semibold shadow-xl shadow-primary-600/30 transition-all active:scale-95 flex items-center gap-2.5"
          >
            <Zap className="w-4 h-4 fill-white" />
            <span>Get Started with Demo Account</span>
          </Link>
          <Link
            href="/login"
            className="px-7 py-3.5 rounded-xl bg-surface hover:bg-surface-card text-text-main border border-surface-border text-sm font-semibold transition-all active:scale-95 flex items-center gap-2 shadow-sm"
          >
            <span>Operator Login</span>
          </Link>
        </div>

        {/* 5-Agent Architecture Showcase */}
        <div className="mt-20 w-full grid grid-cols-1 md:grid-cols-5 gap-4 text-left">
          {[
            { name: 'Planner Agent', desc: 'Calculates graph topology & confidence scores', color: 'border-sky-500/30 text-sky-600 dark:text-sky-400 bg-sky-500/10' },
            { name: 'Execution Agent', desc: 'Dispatches actions to OAuth integrations & models', color: 'border-indigo-500/30 text-indigo-600 dark:text-indigo-400 bg-indigo-500/10' },
            { name: 'Validation Agent', desc: 'Guarantees output contract & data integrity', color: 'border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10' },
            { name: 'Recovery Agent', desc: 'Autonomous retry backoff & fault escalation', color: 'border-amber-500/30 text-amber-600 dark:text-amber-400 bg-amber-500/10' },
            { name: 'Monitoring Agent', desc: 'Real-time telemetry & WebSocket timeline', color: 'border-violet-500/30 text-violet-600 dark:text-violet-400 bg-violet-500/10' },
          ].map((agent, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-surface border border-surface-border shadow-md">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${agent.color} uppercase tracking-wider block w-fit mb-2`}>
                Agent 0{idx + 1}
              </span>
              <h4 className="text-xs font-bold text-text-main">{agent.name}</h4>
              <p className="text-[11px] text-text-sub mt-1 leading-snug">{agent.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature Grid */}
      <section className="py-16 px-6 max-w-6xl mx-auto w-full border-t border-surface-border">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-surface border border-surface-border shadow-md">
            <Sparkles className="w-6 h-6 text-accent-cyan mb-4" />
            <h3 className="text-base font-bold text-text-main mb-2">Prompt to React Flow Graph</h3>
            <p className="text-xs text-text-sub leading-relaxed">
              Multi-tiered AI generator powered by OpenRouter, Google Gemini, and deterministic compiler. Instantly visualizes complete graphs with custom nodes and animated edges.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-surface border border-surface-border shadow-md">
            <Lock className="w-6 h-6 text-primary-600 dark:text-primary-400 mb-4" />
            <h3 className="text-base font-bold text-text-main mb-2">Encrypted OAuth Integrations</h3>
            <p className="text-xs text-text-sub leading-relaxed">
              Real connectors for Gmail, Slack, Discord, and Google Sheets. Access credentials are encrypted at rest with AES-256-GCM and zero-config local simulation support.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-surface border border-surface-border shadow-md">
            <Activity className="w-6 h-6 text-emerald-600 dark:text-emerald-400 mb-4" />
            <h3 className="text-base font-bold text-text-main mb-2">Live Timeline Streaming</h3>
            <p className="text-xs text-text-sub leading-relaxed">
              Inspect step-by-step agent decisions as they stream live over WebSockets. Pause, resume, and cancel runs on demand with full audit persistence in MongoDB.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="h-16 border-t border-surface-border px-8 flex items-center justify-between text-xs text-text-sub">
        <span>Agentflow_AI Platform &copy; 2026. Built strictly according to spec.md</span>
        <div className="flex items-center gap-4">
          <Link href="/login" className="hover:text-text-main transition-colors">Sign In</Link>
          <Link href="/register" className="hover:text-text-main transition-colors">Register</Link>
        </div>
      </footer>
    </div>
  );
}
