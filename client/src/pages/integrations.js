import React, { useEffect, useState } from 'react';
import { 
  Puzzle, 
  Mail, 
  MessageSquare, 
  MessageCircle, 
  Table, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  Lock, 
  Key, 
  ExternalLink, 
  ShieldCheck, 
  Plus 
} from 'lucide-react';
import AppShell from '../components/AppShell/AppShell';
import api from '../services/api';

const INTEGRATIONS_LIST = [
  {
    provider: 'gmail',
    name: 'Gmail Workspace',
    icon: Mail,
    color: 'text-red-500 dark:text-red-400',
    bg: 'bg-red-500/10',
    border: 'border-red-500/20',
    description: 'Dispatch automated operational emails, alert digests, and read incoming messages.',
    scopes: ['https://www.googleapis.com/auth/gmail.send', 'https://www.googleapis.com/auth/gmail.readonly'],
  },
  {
    provider: 'slack',
    name: 'Slack Bot & Channels',
    icon: MessageSquare,
    color: 'text-emerald-500 dark:text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
    description: 'Post structured notifications, incident alerts, and interactive messages to channels.',
    scopes: ['chat:write', 'channels:read'],
  },
  {
    provider: 'discord',
    name: 'Discord Webhooks & Bots',
    icon: MessageCircle,
    color: 'text-violet-500 dark:text-violet-400',
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/20',
    description: 'Send webhook notifications and automated announcements to Discord servers.',
    scopes: ['bot', 'webhook.incoming'],
  },
  {
    provider: 'google_sheets',
    name: 'Google Sheets',
    icon: Table,
    color: 'text-teal-500 dark:text-teal-400',
    bg: 'bg-teal-500/10',
    border: 'border-teal-500/20',
    description: 'Append rows, log telemetry, and maintain audit records directly in cloud spreadsheets.',
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  },
];

export default function IntegrationsPage() {
  const [connectedMap, setConnectedMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [manualModal, setManualModal] = useState(null);
  const [manualCredentials, setManualCredentials] = useState('{}');
  const [saving, setSaving] = useState(false);
  const [actionSuccess, setActionSuccess] = useState(null);

  const fetchIntegrations = async () => {
    try {
      setLoading(true);
      const res = await api.get('/integrations');
      if (res.success && res.data) {
        const map = {};
        res.data.forEach((item) => {
          map[item.provider] = item;
        });
        setConnectedMap(map);
      }
    } catch (e) {
      console.warn('Failed to load integrations:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const handleStartOAuth = async (provider) => {
    try {
      const res = await api.get(`/integrations/oauth/${provider}/start`);
      if (res.authUrl) {
        window.location.href = res.authUrl;
      }
    } catch (e) {
      alert(e.message || 'OAuth initiation failed');
    }
  };

  const handleSaveManual = async (e) => {
    e.preventDefault();
    if (!manualModal) return;

    try {
      setSaving(true);
      const parsed = JSON.parse(manualCredentials);
      await api.post('/integrations', {
        provider: manualModal,
        credentials: parsed,
      });
      setActionSuccess(`Configured ${manualModal} successfully`);
      setTimeout(() => setActionSuccess(null), 3000);
      setManualModal(null);
      fetchIntegrations();
    } catch (err) {
      alert('Invalid JSON credentials or save failed: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell
      title="Third-Party Integrations & Connectors"
      subtitle="Configure OAuth tokens and encrypted credentials for automated external actions"
      actions={
        <button
          onClick={fetchIntegrations}
          className="p-2 rounded-xl bg-surface border border-surface-border text-text-sub hover:text-text-main transition-colors shadow-sm"
          title="Refresh Integration Health"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      }
    >
      <div className="p-8 max-w-6xl mx-auto space-y-6">
        {/* Security Banner */}
        <div className="p-4 rounded-2xl bg-surface-card border border-surface-border flex items-center justify-between text-xs text-text-sub transition-colors">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-primary-500/10 text-primary-600 dark:text-primary-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-text-main">AES-256-GCM Credential Encryption</h4>
              <p className="text-[11px] text-text-sub mt-0.5">
                All OAuth tokens, client secrets, and webhook credentials are cryptographically encrypted at rest with authentication tags.
              </p>
            </div>
          </div>
          <span className="text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 px-2.5 py-1 rounded-full shrink-0">
            Encrypted at Rest
          </span>
        </div>

        {actionSuccess && (
          <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs rounded-xl flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* Integrations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {INTEGRATIONS_LIST.map((integ) => {
            const Icon = integ.icon;
            const connectedInfo = connectedMap[integ.provider];
            const isConnected = !!connectedInfo;

            return (
              <div
                key={integ.provider}
                className="bg-surface border border-surface-border rounded-2xl p-6 shadow-xl flex flex-col justify-between transition-all group"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-3 rounded-xl ${integ.bg} ${integ.color}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-text-main">{integ.name}</h3>
                        <span className="text-[10px] font-mono text-text-sub">{integ.provider}</span>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold font-mono uppercase ${
                        isConnected
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                          : 'bg-surface-card text-text-sub border border-surface-border'
                      }`}
                    >
                      {isConnected ? 'Connected' : 'Not Connected'}
                    </span>
                  </div>

                  <p className="text-xs text-text-sub leading-relaxed mb-4">
                    {integ.description}
                  </p>

                  <div className="pt-3 border-t border-surface-border">
                    <span className="text-[10px] font-semibold text-text-sub uppercase tracking-wider block mb-1.5">
                      Required Scopes
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {integ.scopes.map((s) => (
                        <span
                          key={s}
                          className="px-2 py-0.5 rounded-md bg-surface-card border border-surface-border text-text-sub text-[10px] font-mono"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-5 border-t border-surface-border mt-5 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setManualModal(integ.provider);
                      setManualCredentials('{\n  "apiKey": "mock_api_key_sample",\n  "webhookUrl": "https://hooks.slack.com/services/..."\n}');
                    }}
                    className="text-xs text-text-sub hover:text-text-main flex items-center gap-1.5 font-medium transition-colors"
                  >
                    <Key className="w-3.5 h-3.5 text-text-sub" />
                    <span>Manual Setup</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStartOAuth(integ.provider)}
                    className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-primary-600/20 transition-all flex items-center gap-1.5 active:scale-95"
                  >
                    <span>{isConnected ? 'Reconnect OAuth' : 'Connect via OAuth'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Manual Credentials Modal */}
      {manualModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface border border-surface-border rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150 transition-colors">
            <div className="flex items-center justify-between pb-3 border-b border-surface-border">
              <h3 className="text-sm font-bold text-text-main">
                Configure Credentials: <span className="text-primary-600 dark:text-primary-400 capitalize">{manualModal}</span>
              </h3>
              <button
                onClick={() => setManualModal(null)}
                className="text-text-sub hover:text-text-main text-xs"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleSaveManual} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-text-sub mb-1.5">
                  JSON Encrypted Payload
                </label>
                <textarea
                  rows={6}
                  value={manualCredentials}
                  onChange={(e) => setManualCredentials(e.target.value)}
                  className="w-full p-3 font-mono text-xs bg-surface-card border border-surface-border rounded-xl text-text-main focus:outline-none focus:border-primary-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setManualModal(null)}
                  className="px-4 py-2 text-xs font-semibold text-text-sub hover:text-text-main"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-primary-600/20"
                >
                  {saving ? 'Encrypting & Saving...' : 'Save & Encrypt'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
