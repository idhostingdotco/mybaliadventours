import { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { projectId, publicAnonKey } from '../../../../utils/supabase/info';
import {
  MessageCircle, Mail, RefreshCw, Save, Play, Clock,
  CheckCircle, AlertCircle, Users, Send, Inbox,
  Star, Bell, Phone,
} from 'lucide-react';
import { toast } from 'sonner';

// ─── Types ────────────────────────────────────────────────────────────────────

interface CommsSettings {
  whatsapp_number: string;
  whatsapp_message: string;
  abandoned_recovery_enabled: boolean;
  recovery_delay_hours: number;
  recovery_subject: string;
  review_request_enabled: boolean;
  review_request_delay_hours: number;
}

interface AbandonedStats {
  total: number;
  emailsSent: number;
  pending: number;
  intents: any[];
}

interface ReviewStats {
  totalSent: number;
}

const DEFAULT_SETTINGS: CommsSettings = {
  whatsapp_number: '62123456789',
  whatsapp_message: "Hello! I'm interested in booking a Bali tour. Can you help me?",
  abandoned_recovery_enabled: true,
  recovery_delay_hours: 1,
  recovery_subject: 'Did you forget something? Your Bali tour is waiting 🌴',
  review_request_enabled: true,
  review_request_delay_hours: 24,
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const API = (path: string) =>
  `https://${projectId}.supabase.co/functions/v1/make-server-f68efdf5${path}`;

const headers = { Authorization: `Bearer ${publicAnonKey}`, 'Content-Type': 'application/json' };

// ─── Main Component ───────────────────────────────────────────────────────────

export default function CommunicationsPage() {
  const [settings, setSettings] = useState<CommsSettings>(DEFAULT_SETTINGS);
  const [abandonedStats, setAbandonedStats] = useState<AbandonedStats>({ total: 0, emailsSent: 0, pending: 0, intents: [] });
  const [reviewStats, setReviewStats] = useState<ReviewStats>({ totalSent: 0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [runningAbandoned, setRunningAbandoned] = useState(false);
  const [runningReviews, setRunningReviews] = useState(false);
  const [activeTab, setActiveTab] = useState<'whatsapp' | 'abandoned' | 'reviews'>('whatsapp');

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [settingsRes, abandonedRes, reviewsRes] = await Promise.all([
        fetch(API('/comms/settings'), { headers }),
        fetch(API('/comms/abandoned-stats'), { headers }),
        fetch(API('/comms/review-stats'), { headers }),
      ]);

      const [settingsJson, abandonedJson, reviewsJson] = await Promise.all([
        settingsRes.json(),
        abandonedRes.json(),
        reviewsRes.json(),
      ]);

      if (settingsJson.data) setSettings({ ...DEFAULT_SETTINGS, ...settingsJson.data });
      if (abandonedJson.data) setAbandonedStats(abandonedJson.data);
      if (reviewsJson.data) setReviewStats(reviewsJson.data);
    } catch (err) {
      console.error('Error loading comms data:', err);
      toast.error('Failed to load communications settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(API('/comms/settings'), {
        method: 'POST',
        headers,
        body: JSON.stringify(settings),
      });
      if (!res.ok) throw new Error('Failed to save');
      toast.success('Settings saved successfully');
    } catch (err) {
      console.error('Error saving settings:', err);
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleRunAbandonedCron = async () => {
    setRunningAbandoned(true);
    try {
      const res = await fetch(API('/cron/abandoned-recovery'), { method: 'POST', headers });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to run');
      toast.success(`Abandoned recovery ran: ${json.sent ?? 0} email(s) sent`);
      loadAll();
    } catch (err: any) {
      console.error('Error running abandoned cron:', err);
      toast.error(err.message || 'Failed to run abandoned recovery');
    } finally {
      setRunningAbandoned(false);
    }
  };

  const handleRunReviewCron = async () => {
    setRunningReviews(true);
    try {
      const res = await fetch(API('/cron/review-requests'), { method: 'POST', headers });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to run');
      toast.success(`Review requests ran: ${json.sent ?? 0} email(s) sent`);
      loadAll();
    } catch (err: any) {
      console.error('Error running review cron:', err);
      toast.error(err.message || 'Failed to run review requests');
    } finally {
      setRunningReviews(false);
    }
  };

  const tabs = [
    { key: 'whatsapp' as const, label: 'WhatsApp', icon: MessageCircle },
    { key: 'abandoned' as const, label: 'Abandoned Recovery', icon: Inbox },
    { key: 'reviews' as const, label: 'Review Requests', icon: Star },
  ];

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-80">
          <div className="text-center">
            <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-gray-500 text-sm">Loading…</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-4xl mx-auto space-y-6">

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Bell className="w-6 h-6 text-orange-600" />
              Guest Communications
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              WhatsApp widget, abandoned booking recovery, and post-tour review requests.
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={loadAll}
              className="flex items-center gap-2 px-3 py-2 text-sm border border-gray-200 rounded-xl bg-white text-gray-600 hover:bg-gray-50 transition"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white text-sm font-semibold rounded-xl hover:bg-orange-700 transition disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving…' : 'Save Settings'}
            </button>
          </div>
        </div>

        {/* ── Stats Row ───────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              label: 'Abandoned (Total)', value: abandonedStats.total,
              icon: Inbox, color: 'text-blue-600', bg: 'bg-blue-50',
            },
            {
              label: 'Recovery Emails Sent', value: abandonedStats.emailsSent,
              icon: Send, color: 'text-green-600', bg: 'bg-green-50',
            },
            {
              label: 'Review Emails Sent', value: reviewStats.totalSent,
              icon: Star, color: 'text-orange-600', bg: 'bg-orange-50',
            },
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
                <div className={`w-11 h-11 ${stat.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-xs text-gray-500">{stat.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Tabs ────────────────────────────────────────────────────────── */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {/* Tab bar */}
          <div className="flex border-b border-gray-200">
            {tabs.map(tab => {
              const Icon = tab.icon;
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2 px-5 py-4 text-sm font-medium transition-colors border-b-2 -mb-px ${
                    active
                      ? 'border-orange-600 text-orange-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="p-6">

            {/* ── WhatsApp Tab ─────────────────────────────────────────── */}
            {activeTab === 'whatsapp' && (
              <div className="space-y-6">
                <div className="flex items-start gap-3 p-4 bg-[#25D366]/10 border border-[#25D366]/30 rounded-xl">
                  <div className="w-9 h-9 bg-[#25D366] rounded-full flex items-center justify-center flex-shrink-0">
                    <MessageCircle className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">WhatsApp Live Chat Widget</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      A floating green button appears on every public page, letting customers start a WhatsApp chat instantly.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      WhatsApp Number (digits only, with country code)
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-2.5 bg-gray-100 border border-gray-300 rounded-lg text-sm text-gray-500">+</span>
                      <input
                        type="text"
                        value={settings.whatsapp_number}
                        onChange={e => setSettings(s => ({ ...s, whatsapp_number: e.target.value.replace(/\D/g, '') }))}
                        placeholder="62123456789"
                        className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <p className="text-xs text-gray-400 mt-1">Example: 62123456789 (Indonesia +62, then the number)</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Pre-filled Default Message
                    </label>
                    <textarea
                      value={settings.whatsapp_message}
                      onChange={e => setSettings(s => ({ ...s, whatsapp_message: e.target.value }))}
                      rows={3}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                      placeholder="Hello! I'm interested in booking a tour."
                    />
                    <p className="text-xs text-gray-400 mt-1">Customers can edit this before sending.</p>
                  </div>

                  <div className="bg-gray-50 rounded-xl p-4">
                    <p className="text-sm font-medium text-gray-700 mb-2">Preview link</p>
                    <a
                      href={`https://wa.me/${settings.whatsapp_number}?text=${encodeURIComponent(settings.whatsapp_message)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-[#25D366] hover:underline break-all"
                    >
                      {`https://wa.me/${settings.whatsapp_number}`}
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* ── Abandoned Recovery Tab ───────────────────────────────── */}
            {activeTab === 'abandoned' && (
              <div className="space-y-6">
                <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                  <Inbox className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">Abandoned Booking Recovery</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      When a customer reaches the payment page but doesn't complete the booking, their intent is tracked. After the delay, a recovery email is sent automatically via Brevo.
                    </p>
                  </div>
                </div>

                {/* Enable toggle */}
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-xl">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">Enable Recovery Emails</p>
                    <p className="text-xs text-gray-500">Send recovery emails to customers who didn't complete checkout</p>
                  </div>
                  <button
                    onClick={() => setSettings(s => ({ ...s, abandoned_recovery_enabled: !s.abandoned_recovery_enabled }))}
                    className={`relative w-12 h-6 rounded-full transition-colors ${
                      settings.abandoned_recovery_enabled ? 'bg-orange-600' : 'bg-gray-300'
                    }`}
                  >
                    <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${
                      settings.abandoned_recovery_enabled ? 'left-7' : 'left-1'
                    }`} />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Recovery Delay (hours after abandonment)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={72}
                      value={settings.recovery_delay_hours}
                      onChange={e => setSettings(s => ({ ...s, recovery_delay_hours: parseInt(e.target.value) || 1 }))}
                      className="w-32 px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                    <p className="text-xs text-gray-400 mt-1">Email sends if booking is not completed within this many hours.</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Subject</label>
                    <input
                      type="text"
                      value={settings.recovery_subject}
                      onChange={e => setSettings(s => ({ ...s, recovery_subject: e.target.value }))}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>

                {/* Stats & manual trigger */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-2">
                  {[
                    { label: 'Total Intents Tracked', value: abandonedStats.total, color: 'text-gray-900' },
                    { label: 'Emails Sent', value: abandonedStats.emailsSent, color: 'text-green-600' },
                    { label: 'Pending (not sent)', value: abandonedStats.pending, color: 'text-amber-600' },
                  ].map((s, i) => (
                    <div key={i} className="bg-gray-50 rounded-xl p-4 text-center">
                      <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
                    </div>
                  ))}
                </div>

                {/* Pending intents list */}
                {abandonedStats.intents.filter((i: any) => !i.email_sent).length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-3">
                      Pending Recovery Emails ({abandonedStats.intents.filter((i: any) => !i.email_sent).length})
                    </p>
                    <div className="border border-gray-200 rounded-xl overflow-hidden">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tour</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Value</th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {abandonedStats.intents
                            .filter((i: any) => !i.email_sent)
                            .slice(0, 10)
                            .map((intent: any, i: number) => (
                              <tr key={i} className="hover:bg-gray-50">
                                <td className="px-4 py-3">
                                  <p className="font-medium text-gray-900">{intent.name || '—'}</p>
                                  <p className="text-xs text-gray-500">{intent.email}</p>
                                </td>
                                <td className="px-4 py-3 text-gray-700">{intent.tourTitle || '—'}</td>
                                <td className="px-4 py-3 font-semibold text-gray-900">
                                  {intent.totalPrice ? `$${Number(intent.totalPrice).toFixed(0)}` : '—'}
                                </td>
                                <td className="px-4 py-3 text-xs text-gray-500">
                                  {intent.timestamp ? new Date(intent.timestamp).toLocaleString() : '—'}
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                <button
                  onClick={handleRunAbandonedCron}
                  disabled={runningAbandoned}
                  className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {runningAbandoned ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                  {runningAbandoned ? 'Running…' : 'Run Now (Manual Trigger)'}
                </button>
              </div>
            )}

            {/* ── Review Requests Tab ──────────────────────────────────── */}
            {activeTab === 'reviews' && (
              <div className="space-y-6">
                <div className="flex items-start gap-3 p-4 bg-orange-50 border border-orange-200 rounded-xl">
                  <Star className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">Post-Tour Review Requests</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Automatically emails customers after their tour is completed, asking them to leave a review. Powered by Brevo. Each customer is emailed only once per booking.
                    </p>
                  </div>
                </div>

                {/* Enable toggle */}
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-xl">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">Enable Review Request Emails</p>
                    <p className="text-xs text-gray-500">Automatically send review requests after tour completion</p>
                  </div>
                  <button
                    onClick={() => setSettings(s => ({ ...s, review_request_enabled: !s.review_request_enabled }))}
                    className={`relative w-12 h-6 rounded-full transition-colors ${
                      settings.review_request_enabled ? 'bg-orange-600' : 'bg-gray-300'
                    }`}
                  >
                    <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${
                      settings.review_request_enabled ? 'left-7' : 'left-1'
                    }`} />
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Send review request (hours after tour date)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={168}
                    value={settings.review_request_delay_hours}
                    onChange={e => setSettings(s => ({ ...s, review_request_delay_hours: parseInt(e.target.value) || 24 }))}
                    className="w-32 px-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Typically 24 hours (1 day after the tour) gives customers time to reflect on their experience.
                  </p>
                </div>

                {/* Stats */}
                <div className="bg-gray-50 rounded-xl p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                      <Mail className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gray-900">{reviewStats.totalSent}</p>
                      <p className="text-xs text-gray-500">Review request emails sent (all-time)</p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-400">
                    The cron job runs daily and checks for confirmed bookings whose tour date was {settings.review_request_delay_hours}h ago. Each booking receives only one review email.
                  </p>
                </div>

                {/* Email preview */}
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Email Preview</p>
                  </div>
                  <div className="p-5 space-y-2 text-sm">
                    <div className="flex gap-2">
                      <span className="text-gray-400 w-16 flex-shrink-0">Subject:</span>
                      <span className="font-medium text-gray-800">How was your Bali adventure? ⭐ We'd love your feedback</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-gray-400 w-16 flex-shrink-0">From:</span>
                      <span className="text-gray-800">Bali AdvenTours (via Brevo)</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-gray-400 w-16 flex-shrink-0">To:</span>
                      <span className="text-gray-800">Customer email</span>
                    </div>
                    <div className="mt-3 bg-orange-50 border border-orange-100 rounded-lg p-4 text-gray-700 leading-relaxed">
                      <p className="font-semibold mb-1">Hi [Customer Name],</p>
                      <p>We hope you had an amazing time on your <strong>[Tour Name]</strong> experience! 🌴</p>
                      <p className="mt-2">Your feedback helps other travellers discover Bali's best experiences and helps us continue improving. It only takes 2 minutes!</p>
                      <div className="mt-4 inline-block bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-semibold">
                        ⭐ Leave a Review
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleRunReviewCron}
                  disabled={runningReviews}
                  className="flex items-center gap-2 px-5 py-2.5 bg-orange-600 text-white text-sm font-semibold rounded-xl hover:bg-orange-700 transition disabled:opacity-50"
                >
                  {runningReviews ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Play className="w-4 h-4" />
                  )}
                  {runningReviews ? 'Running…' : 'Run Now (Manual Trigger)'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── Cron Schedule Info ───────────────────────────────────────────── */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-gray-400" />
            <h3 className="text-sm font-semibold text-gray-900">Cron Schedule (Vercel)</h3>
          </div>
          <div className="space-y-3">
            {[
              {
                name: 'Abandoned Booking Recovery',
                schedule: 'Every hour',
                endpoint: '/make-server-f68efdf5/cron/abandoned-recovery',
                method: 'POST',
              },
              {
                name: 'Review Request Emails',
                schedule: 'Daily at 9:00 AM WIB',
                endpoint: '/make-server-f68efdf5/cron/review-requests',
                method: 'POST',
              },
            ].map((cron, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">{cron.name}</p>
                  <p className="text-xs text-gray-500">{cron.schedule}</p>
                  <code className="text-xs text-gray-400 font-mono break-all">{cron.method} {cron.endpoint}</code>
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-4">
            Add these to your <code className="font-mono">vercel.json</code> crons config to automate email delivery.
          </p>
        </div>

      </div>
    </AdminLayout>
  );
}
