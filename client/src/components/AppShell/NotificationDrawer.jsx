import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  X, 
  Bell, 
  CheckCircle2, 
  AlertTriangle, 
  AlertOctagon, 
  Info, 
  CheckCheck, 
  ExternalLink 
} from 'lucide-react';
import api from '../../services/api';
import { listenToNotifications } from '../../services/socket';

export default function NotificationDrawer({ isOpen, onClose }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await api.get('/notifications');
      if (res.success && res.data) {
        setNotifications(res.data.items || []);
        setUnreadCount(res.data.unreadCount || 0);
      }
    } catch (e) {
      console.warn('Could not fetch notifications:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }

    // Subscribe to live notifications via socket
    const cleanup = listenToNotifications((newNotif) => {
      fetchNotifications();
    });

    return cleanup;
  }, [isOpen]);

  const handleMarkAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (e) {}
  };

  const handleMarkRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id || n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (e) {}
  };

  if (!isOpen) return null;

  const getIcon = (type) => {
    switch (type) {
      case 'success': return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-amber-400" />;
      case 'escalation':
      case 'error': return <AlertOctagon className="w-4 h-4 text-rose-400" />;
      default: return <Info className="w-4 h-4 text-sky-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-96 bg-surface border-l border-surface-border h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="p-5 border-b border-surface-border flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Bell className="w-4 h-4 text-primary-400" />
            <h3 className="text-sm font-bold text-slate-100">Audit Notifications</h3>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 text-[10px] font-bold bg-primary-500 text-white rounded-full">
                {unreadCount} new
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                title="Mark all as read"
                className="p-1 text-slate-400 hover:text-slate-200 text-xs flex items-center gap-1"
              >
                <CheckCheck className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1 rounded-md text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {loading && notifications.length === 0 ? (
            <div className="text-center py-12 text-xs text-slate-500">Loading alerts...</div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto mb-3 text-slate-600">
                <Bell className="w-6 h-6" />
              </div>
              <p className="text-xs font-semibold text-slate-400">No new notifications</p>
              <p className="text-[11px] text-slate-500 mt-1">
                Execution events and agent escalations will appear here.
              </p>
            </div>
          ) : (
            notifications.map((item) => {
              const id = item._id || item.id;
              return (
                <div
                  key={id}
                  onClick={() => !item.isRead && handleMarkRead(id)}
                  className={`p-3.5 rounded-xl border transition-all ${
                    item.isRead
                      ? 'bg-slate-900/40 border-slate-800/60 opacity-75'
                      : 'bg-slate-900 border-primary-500/30 shadow-sm'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 shrink-0">{getIcon(item.type)}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <h5 className="text-xs font-semibold text-slate-200 truncate">
                          {item.title}
                        </h5>
                        <span className="text-[10px] text-slate-500 shrink-0 font-mono">
                          {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                        {item.message}
                      </p>

                      {item.executionId && (
                        <Link
                          href={`/executions/${item.executionId}`}
                          onClick={onClose}
                          className="inline-flex items-center gap-1 mt-2 text-[11px] font-semibold text-primary-400 hover:text-primary-300 transition-colors"
                        >
                          <span>Inspect Execution Run</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
