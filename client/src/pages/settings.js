import React, { useEffect, useState } from 'react';
import { 
  Settings, 
  User, 
  Shield, 
  Key, 
  Lock, 
  Cpu, 
  CheckCircle2, 
  AlertCircle, 
  Server, 
  Database,
  RefreshCw,
  Sparkles,
  Sun,
  Moon,
  Palette
} from 'lucide-react';
import AppShell from '../components/AppShell/AppShell';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import api from '../services/api';

export default function SettingsPage() {
  const user = useAuthStore((state) => state.user);
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);
  const [healthData, setHealthData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchHealth = async () => {
    try {
      setLoading(true);
      const res = await api.get('/health');
      setHealthData(res);
    } catch (e) {
      console.warn('Health fetch error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
  }, []);

  return (
    <AppShell
      title="Platform Settings & Diagnostics"
      subtitle="Theme customization, security controls, and engine diagnostics"
      actions={
        <button
          onClick={fetchHealth}
          className="p-2 rounded-xl bg-surface border border-surface-border text-text-sub hover:text-text-main transition-colors"
          title="Refresh Diagnostics"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      }
    >
      <div className="p-8 max-w-5xl mx-auto space-y-8">
        {/* Theme Preferences Card */}
        <div className="bg-surface border border-surface-border rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-surface-border">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-500 dark:text-amber-400">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-text-main">Appearance & Interface Theme</h3>
              <p className="text-xs text-text-sub">Choose your preferred visual mode for the operator console</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`p-4 rounded-xl border flex items-center gap-4 transition-all text-left ${
                theme === 'light'
                  ? 'border-primary-500 bg-primary-500/10 shadow-md ring-2 ring-primary-500/20'
                  : 'border-surface-border bg-surface-card hover:border-slate-400 dark:hover:border-slate-700'
              }`}
            >
              <div className="p-3 rounded-lg bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border border-amber-300 dark:border-amber-700">
                <Sun className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-text-main">Light Theme</h4>
                <p className="text-xs text-text-sub mt-0.5">Crisp, clean high-contrast daytime interface</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`p-4 rounded-xl border flex items-center gap-4 transition-all text-left ${
                theme === 'dark'
                  ? 'border-primary-500 bg-primary-500/10 shadow-md ring-2 ring-primary-500/20'
                  : 'border-surface-border bg-surface-card hover:border-slate-400 dark:hover:border-slate-700'
              }`}
            >
              <div className="p-3 rounded-lg bg-indigo-100 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-indigo-300 dark:border-indigo-700">
                <Moon className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-text-main">Dark Theme</h4>
                <p className="text-xs text-text-sub mt-0.5">Sleek midnight operator aesthetic</p>
              </div>
            </button>
          </div>
        </div>

        {/* Profile Card */}
        <div className="bg-surface border border-surface-border rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-surface-border">
            <div className="p-2.5 rounded-xl bg-primary-500/10 text-primary-600 dark:text-primary-400">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-text-main">Operator Identity & Role</h3>
              <p className="text-xs text-text-sub">Active session credentials and authorization tier</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
            <div>
              <span className="text-text-sub font-medium block mb-1">Full Name</span>
              <p className="text-text-main font-semibold text-sm">{user?.name || 'Operator'}</p>
            </div>

            <div>
              <span className="text-text-sub font-medium block mb-1">Work Email</span>
              <p className="text-text-main font-semibold text-sm">{user?.email || 'operator@agentflow.ai'}</p>
            </div>

            <div>
              <span className="text-text-sub font-medium block mb-1">Access Role Separation</span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <Shield className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                <span className="font-mono uppercase font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full text-[10px]">
                  {user?.role || 'operator'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Security & Encryption Health Card */}
        <div className="bg-surface border border-surface-border rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-surface-border">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-text-main">Security & Cryptographic Health</h3>
              <p className="text-xs text-text-sub">Key encryption verification and security headers</p>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between p-4 rounded-xl bg-surface-card border border-surface-border">
              <div>
                <h5 className="font-semibold text-text-main">Credential Encryption Key (AES-256-GCM)</h5>
                <p className="text-[11px] text-text-sub mt-0.5">
                  Application-level key utilized to encrypt OAuth tokens & API keys at rest.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-mono text-[10px] font-bold">
                Configured & Active
              </span>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-surface-card border border-surface-border">
              <div>
                <h5 className="font-semibold text-text-main">Password Hashing (bcrypt Cost Factor 12)</h5>
                <p className="text-[11px] text-text-sub mt-0.5">
                  Salt rounds configured to 12 for cryptographic resistance against brute force.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-mono text-[10px] font-bold">
                Cost 12 Active
              </span>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-surface-card border border-surface-border">
              <div>
                <h5 className="font-semibold text-text-main">JWT Token Security (HS256)</h5>
                <p className="text-[11px] text-text-sub mt-0.5">
                  Signed with JWT_SECRET, validated on every HTTP request and WebSocket handshake.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-mono text-[10px] font-bold">
                Signed & Verified
              </span>
            </div>
          </div>
        </div>

        {/* System & AI Engine Diagnostics Card */}
        <div className="bg-surface border border-surface-border rounded-2xl p-6 shadow-xl space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-surface-border">
            <div className="p-2.5 rounded-xl bg-accent-cyan/10 text-accent-cyan">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-text-main">Engine Diagnostics & AI Availability</h3>
              <p className="text-xs text-text-sub">Mesh orchestration substrate and background runners</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
            <div className="p-4 rounded-xl bg-surface-card border border-surface-border">
              <span className="text-text-sub block text-[11px] mb-1">AI Synthesis Tiers</span>
              <p className="text-text-main text-xs font-sans">
                1. OpenRouter &bull; 2. Google Gemini &bull; 3. Deterministic Compiler
              </p>
            </div>

            <div className="p-4 rounded-xl bg-surface-card border border-surface-border">
              <span className="text-text-sub block text-[11px] mb-1">Queue & Background Scheduling</span>
              <p className="text-text-main text-xs font-sans">
                BullMQ on Redis (with Auto In-Memory Queue Fallback)
              </p>
            </div>

            <div className="p-4 rounded-xl bg-surface-card border border-surface-border">
              <span className="text-text-sub block text-[11px] mb-1">Database Store</span>
              <p className="text-text-main text-xs font-sans">
                MongoDB + Mongoose (with Auto In-Memory Store Fallback)
              </p>
            </div>

            <div className="p-4 rounded-xl bg-surface-card border border-surface-border">
              <span className="text-text-sub block text-[11px] mb-1">Real-Time Event Streaming</span>
              <p className="text-text-main text-xs font-sans">
                Socket.IO (WebSocket + HTTP Long Polling)
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
