import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Bell, Sparkles, Plus, Radio, Activity } from 'lucide-react';
import api from '../../services/api';
import { listenToNotifications } from '../../services/socket';
import NotificationDrawer from './NotificationDrawer';
import ThemeToggle from '../UI/ThemeToggle';

export default function Header({ title, subtitle, actions }) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // Fetch unread count
    api.get('/notifications')
      .then((res) => {
        if (res.success && res.data) {
          setUnreadCount(res.data.unreadCount || 0);
        }
      })
      .catch(() => {});

    // Listen for new notifications via socket
    const cleanup = listenToNotifications(() => {
      setUnreadCount((prev) => prev + 1);
    });

    return cleanup;
  }, []);

  return (
    <>
      <header className="h-16 bg-surface/80 backdrop-blur-md border-b border-surface-border px-8 flex items-center justify-between z-10 shrink-0">
        {/* Title / Breadcrumb */}
        <div>
          <h1 className="text-base font-bold text-slate-100 flex items-center gap-2">
            {title || 'Dashboard'}
          </h1>
          {subtitle && (
            <p className="text-xs text-slate-400 font-medium -mt-0.5">{subtitle}</p>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-4">
          {actions}

          {/* System Heartbeat indicator */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse" />
            <span>Multi-Agent Mesh Live</span>
          </div>

          {/* Theme Toggle Button */}
          <ThemeToggle />

          {/* Notification Button */}
          <button
            onClick={() => setIsDrawerOpen(true)}
            className="relative p-2 rounded-xl bg-surface border border-surface-border text-text-sub hover:text-text-main hover:bg-surface-card transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-primary-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Notification Drawer */}
      <NotificationDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
    </>
  );
}
