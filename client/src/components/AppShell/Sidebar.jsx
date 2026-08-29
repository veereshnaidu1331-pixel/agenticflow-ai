import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  LayoutDashboard,
  GitMerge,
  Sparkles,
  PlayCircle,
  Puzzle,
  Settings,
  LogOut,
  Shield,
  Bot,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

const NAV_ITEMS = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Workflows', href: '/workflows', icon: GitMerge },
  { name: 'AI Builder', href: '/workflows/builder', icon: Sparkles, highlight: true },
  { name: 'Executions', href: '/executions', icon: PlayCircle },
  { name: 'Integrations', href: '/integrations', icon: Puzzle },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export default function Sidebar() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <aside className="w-64 bg-surface border-r border-surface-border flex flex-col h-screen select-none shrink-0 z-20 transition-colors">
      {/* Brand Header */}
      <div className="h-16 px-6 border-b border-surface-border flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary-600 to-accent-cyan flex items-center justify-center shadow-lg shadow-primary-500/20">
          <Bot className="w-5 h-5 text-white" />
        </div>
        <div>
          <span className="text-sm font-bold tracking-tight text-text-main block">
            Agentflow<span className="text-primary-600 dark:text-primary-400">_AI</span>
          </span>
          <span className="text-[10px] text-text-sub font-mono block">Operations Console</span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        <div className="text-[11px] font-semibold text-text-sub uppercase tracking-wider px-3 mb-2">
          Platform
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = router.pathname === item.href || (item.href !== '/dashboard' && router.pathname.startsWith(item.href) && item.href !== '/workflows/builder');
          const isExact = router.pathname === item.href;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 group ${
                isExact || (item.href === '/workflows' && router.pathname.startsWith('/workflows/') && router.pathname !== '/workflows/builder')
                  ? 'bg-primary-500/15 text-primary-600 dark:text-primary-400 border border-primary-500/30 font-bold'
                  : 'text-text-sub hover:text-text-main hover:bg-surface-card border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                    item.highlight ? 'text-accent-cyan' : isExact ? 'text-primary-600 dark:text-primary-400' : 'text-text-sub group-hover:text-text-main'
                  }`}
                />
                <span>{item.name}</span>
              </div>
              {item.highlight && (
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-accent-cyan/15 text-accent-cyan border border-accent-cyan/30">
                  AI
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* User profile & Logout */}
      <div className="p-4 border-t border-surface-border bg-surface-card/40">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-950 border border-primary-500/40 flex items-center justify-center text-xs font-bold text-primary-700 dark:text-primary-300">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'O'}
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-xs font-semibold text-text-main truncate block">
                {user?.name || 'Operator'}
              </span>
              <div className="flex items-center gap-1.5">
                <Shield className="w-3 h-3 text-emerald-500 dark:text-emerald-400" />
                <span className="text-[10px] text-text-sub uppercase font-mono">
                  {user?.role || 'operator'}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            title="Log out"
            className="p-1.5 rounded-lg text-text-sub hover:text-rose-500 hover:bg-surface-card transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
