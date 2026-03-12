import { useState, useEffect } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { useSiteSettings, SITE_DEFAULTS, type SiteSettings, type ColorTheme, type FontFamily } from '../../../contexts/SiteSettingsContext';
import { supabase } from '../../../lib/supabase';
import {
  Settings, Globe, Palette, Share2, Info, Phone, FileText, Shield, Home,
  Save, Check, ChevronRight, Plus, Trash2, Image, Type, Monitor, Mail
} from 'lucide-react';

// ─── Tab config ───────────────────────────────────────────────────────────────

const TABS = [
  { id: 'general',    label: 'General',         icon: Globe },
  { id: 'appearance', label: 'Appearance',       icon: Palette },
  { id: 'social',     label: 'Social Media',     icon: Share2 },
  { id: 'about',      label: 'About Page',       icon: Info },
  { id: 'contact',    label: 'Contact Info',     icon: Phone },
  { id: 'email',      label: 'Email Settings',   icon: Mail },
  { id: 'terms',      label: 'Terms & Conditions', icon: FileText },
  { id: 'privacy',    label: 'Privacy Policy',   icon: Shield },
  { id: 'homepage',   label: 'Homepage',         icon: Home },
];

const COLOR_THEMES: { value: ColorTheme; label: string; color: string }[] = [
  { value: 'orange', label: 'Bali Orange', color: '#ea580c' },
  { value: 'blue',   label: 'Ocean Blue',  color: '#2563eb' },
  { value: 'green',  label: 'Forest Green',color: '#16a34a' },
  { value: 'purple', label: 'Royal Purple',color: '#9333ea' },
  { value: 'teal',   label: 'Teal',        color: '#0d9488' },
  { value: 'red',    label: 'Deep Red',    color: '#dc2626' },
];

const FONT_OPTIONS: { value: FontFamily; label: string; sample: string }[] = [
  { value: 'inter',      label: 'Inter',           sample: 'Clean & Modern' },
  { value: 'poppins',    label: 'Poppins',         sample: 'Friendly & Round' },
  { value: 'lato',       label: 'Lato',            sample: 'Clear & Readable' },
  { value: 'montserrat', label: 'Montserrat',      sample: 'Bold & Geometric' },
  { value: 'raleway',    label: 'Raleway',         sample: 'Elegant & Thin' },
  { value: 'playfair',   label: 'Playfair Display',sample: 'Classic & Serif' },
];

// ─── Reusable field components ────────────────────────────────────────────────

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-1">{label}</label>
      {hint && <p className="text-xs text-gray-500 mb-2">{hint}</p>}
      {children}
    </div>
  );
}

function Input({ value, onChange, placeholder, type = 'text' }: { value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
    />
  );
}

function Textarea({ value, onChange, rows = 5, placeholder }: { value: string; onChange: (v: string) => void; rows?: number; placeholder?: string }) {
  return (
    <textarea
      value={value}
      onChange={e => onChange(e.target.value)}
      rows={rows}
      placeholder={placeholder}
      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-y font-mono"
    />
  );
}

// ─── Save bar ─────────────────────────────────────────────────────────────────

function SaveBar({ onSave, saving, saved }: { onSave: () => void; saving: boolean; saved: boolean }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <p className="text-sm text-gray-500">Changes are saved to the KV store and take effect immediately.</p>
      <button
        onClick={onSave}
        disabled={saving}
        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
          saved ? 'bg-green-600 text-white' : 'bg-orange-600 text-white hover:bg-orange-700'
        } disabled:opacity-60`}
      >
        {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
        {saving ? 'Saving…' : saved ? 'Saved!' : 'Save Settings'}
      </button>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function SiteSettingsPage() {
  const { settings, saveSettings } = useSiteSettings();
  const [activeTab, setActiveTab] = useState('general');
  const [draft, setDraft] = useState<SiteSettings>({ ...SITE_DEFAULTS });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [tours, setTours] = useState<any[]>([]);
  const [articles, setArticles] = useState<any[]>([]);

  // Sync draft when settings load
  useEffect(() => {
    setDraft({ ...SITE_DEFAULTS, ...settings });
  }, [settings]);

  // Load tours and articles for homepage picker
  useEffect(() => {
    supabase.from('tours').select('id, title, image, slug').order('title').then(({ data }) => {
      if (data) setTours(data);
    });
    supabase.from('blog_posts').select('id, title, slug').order('title').then(({ data }) => {
      if (data) setArticles(data);
    });
  }, []);

  const set = (key: keyof SiteSettings, value: any) => {
    setDraft(d => ({ ...d, [key]: value }));
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await saveSettings(draft);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Settings className="w-6 h-6 text-orange-600" />
            Site Settings
          </h1>
          <p className="text-gray-500 text-sm mt-1">Manage all aspects of your website content and appearance.</p>
        </div>

        <div className="flex gap-6">
          {/* Sidebar tabs */}
          <aside className="w-52 flex-shrink-0">
            <nav className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              {TABS.map(tab => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-2.5 px-4 py-3 text-sm text-left border-b border-gray-100 last:border-0 transition-colors ${
                      isActive ? 'bg-orange-50 text-orange-700 font-semibold' : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="leading-tight">{tab.label}</span>
                    {isActive && <ChevronRight className="w-3 h-3 ml-auto" />}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Tab content */}
          <div className="flex-1 min-w-0">
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <SaveBar onSave={handleSave} saving={saving} saved={saved} />

              {/* ── GENERAL ── */}
              {activeTab === 'general' && (
                <div className="space-y-5">
                  <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><Globe className="w-5 h-5 text-orange-600" />General Settings</h2>
                  <Field label="Site Name" hint="Appears in header, footer, and browser tab.">
                    <Input value={draft.siteName} onChange={v => set('siteName', v)} placeholder="Bali Adventours" />
                  </Field>
                  <Field label="Tagline" hint="Short description shown in the footer.">
                    <Input value={draft.tagline} onChange={v => set('tagline', v)} placeholder="Your trusted partner for authentic Bali experiences." />
                  </Field>
                  <Field label="Logo URL" hint="Paste an image URL to use as your logo. Leave empty to use text logo.">
                    <Input value={draft.logoUrl} onChange={v => set('logoUrl', v)} placeholder="https://your-cdn.com/logo.png" />
                    {draft.logoUrl && (
                      <div className="mt-2 p-3 bg-gray-50 rounded-lg inline-block">
                        <img src={draft.logoUrl} alt="Logo preview" className="h-10 object-contain" onError={e => (e.currentTarget.style.display = 'none')} />
                      </div>
                    )}
                  </Field>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <Field label="Email">
                      <Input value={draft.email} onChange={v => set('email', v)} placeholder="info@baliadventours.com" type="email" />
                    </Field>
                    <Field label="Phone">
                      <Input value={draft.phone} onChange={v => set('phone', v)} placeholder="+62 123 456 789" />
                    </Field>
                  </div>
                  <Field label="WhatsApp Number" hint="Include country code, no spaces or +. e.g. 62123456789">
                    <Input value={draft.whatsapp} onChange={v => set('whatsapp', v)} placeholder="62123456789" />
                  </Field>
                  <Field label="Address" hint="One line per address line. Press Enter to break lines.">
                    <Textarea value={draft.address} onChange={v => set('address', v)} rows={3} placeholder={'Jl. Raya Ubud No. 123\nUbud, Bali 80571, Indonesia'} />
                  </Field>
                </div>
              )}

              {/* ── APPEARANCE ── */}
              {activeTab === 'appearance' && (
                <div className="space-y-8">
                  <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><Palette className="w-5 h-5 text-orange-600" />Appearance</h2>

                  {/* Color theme */}
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-3">Brand Color Theme</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {COLOR_THEMES.map(theme => (
                        <button
                          key={theme.value}
                          onClick={() => set('colorTheme', theme.value)}
                          className={`flex items-center gap-3 p-3 border-2 rounded-xl transition-all ${
                            draft.colorTheme === theme.value ? 'border-gray-900 bg-gray-50' : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="w-8 h-8 rounded-lg flex-shrink-0" style={{ backgroundColor: theme.color }} />
                          <div className="text-left">
                            <p className="text-sm font-semibold text-gray-900">{theme.label}</p>
                            <p className="text-xs text-gray-500">{theme.color}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-gray-400 mt-2">* Color changes apply sitewide. Preview by saving and refreshing the public site.</p>
                  </div>

                  {/* Font */}
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-1.5"><Type className="w-4 h-4" />Font Family</p>
                    <div className="space-y-2">
                      {FONT_OPTIONS.map(f => (
                        <button
                          key={f.value}
                          onClick={() => set('fontFamily', f.value)}
                          className={`w-full flex items-center justify-between px-4 py-3 border-2 rounded-xl transition-all text-left ${
                            draft.fontFamily === f.value ? 'border-orange-500 bg-orange-50' : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <span className="text-sm font-semibold text-gray-900">{f.label}</span>
                          <span className="text-xs text-gray-500">{f.sample}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Header style */}
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-1.5"><Monitor className="w-4 h-4" />Header Style</p>
                    <div className="grid grid-cols-2 gap-3">
                      {[{ value: 'white', label: 'White / Light', desc: 'Clean white header' }, { value: 'dark', label: 'Dark', desc: 'Dark background header' }].map(opt => (
                        <button key={opt.value} onClick={() => set('headerStyle', opt.value as any)}
                          className={`p-4 border-2 rounded-xl text-left transition-all ${draft.headerStyle === opt.value ? 'border-orange-500 bg-orange-50' : 'border-gray-200 hover:border-gray-300'}`}>
                          <div className={`h-12 rounded-lg mb-3 flex items-center px-3 gap-2 ${opt.value === 'dark' ? 'bg-gray-900' : 'bg-white border border-gray-200'}`}>
                            <div className="w-16 h-3 rounded bg-current opacity-80" style={{ color: opt.value === 'dark' ? '#fff' : '#111' }} />
                            <div className="ml-auto flex gap-1">
                              {[1,2,3].map(i => <div key={i} className="w-8 h-2 rounded" style={{ backgroundColor: opt.value === 'dark' ? '#9ca3af' : '#6b7280' }} />)}
                            </div>
                          </div>
                          <p className="text-sm font-semibold text-gray-900">{opt.label}</p>
                          <p className="text-xs text-gray-500">{opt.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Footer style */}
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-3">Footer Style</p>
                    <div className="grid grid-cols-2 gap-3">
                      {[{ value: 'dark', label: 'Dark', desc: 'Dark footer (default)' }, { value: 'light', label: 'Light', desc: 'Light gray footer' }].map(opt => (
                        <button key={opt.value} onClick={() => set('footerStyle', opt.value as any)}
                          className={`p-4 border-2 rounded-xl text-left transition-all ${draft.footerStyle === opt.value ? 'border-orange-500 bg-orange-50' : 'border-gray-200 hover:border-gray-300'}`}>
                          <div className={`h-12 rounded-lg mb-3 ${opt.value === 'dark' ? 'bg-gray-900' : 'bg-gray-100 border border-gray-200'}`} />
                          <p className="text-sm font-semibold text-gray-900">{opt.label}</p>
                          <p className="text-xs text-gray-500">{opt.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ── SOCIAL MEDIA ── */}
              {activeTab === 'social' && (
                <div className="space-y-5">
                  <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><Share2 className="w-5 h-5 text-orange-600" />Social Media Links</h2>
                  <p className="text-sm text-gray-500">Enter full URLs to your social profiles. Leave empty to hide the icon.</p>
                  {[
                    { key: 'socialFacebook', label: 'Facebook', placeholder: 'https://facebook.com/yourpage' },
                    { key: 'socialInstagram', label: 'Instagram', placeholder: 'https://instagram.com/yourprofile' },
                    { key: 'socialTwitter', label: 'Twitter / X', placeholder: 'https://twitter.com/yourhandle' },
                    { key: 'socialYoutube', label: 'YouTube', placeholder: 'https://youtube.com/yourchannel' },
                    { key: 'socialTiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@yourprofile' },
                  ].map(({ key, label, placeholder }) => (
                    <Field key={key} label={label}>
                      <Input value={(draft as any)[key]} onChange={v => set(key as keyof SiteSettings, v)} placeholder={placeholder} />
                    </Field>
                  ))}
                </div>
              )}

              {/* ── ABOUT PAGE ── */}
              {activeTab === 'about' && (
                <div className="space-y-5">
                  <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><Info className="w-5 h-5 text-orange-600" />About Page Content</h2>
                  <Field label="Hero Title">
                    <Input value={draft.aboutHeroTitle} onChange={v => set('aboutHeroTitle', v)} placeholder="About Bali Adventours" />
                  </Field>
                  <Field label="Hero Subtitle">
                    <Input value={draft.aboutHeroSubtitle} onChange={v => set('aboutHeroSubtitle', v)} placeholder="Your trusted partner since 2011" />
                  </Field>
                  <Field label="Our Story" hint="Use double newlines to separate paragraphs.">
                    <Textarea value={draft.aboutStory} onChange={v => set('aboutStory', v)} rows={10} placeholder="Tell your brand story here..." />
                  </Field>

                  {/* Stats editor */}
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-3">Stats / Numbers</p>
                    <div className="space-y-2">
                      {draft.aboutStats.map((stat, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <input
                            value={stat.number}
                            onChange={e => {
                              const next = [...draft.aboutStats];
                              next[i] = { ...next[i], number: e.target.value };
                              set('aboutStats', next);
                            }}
                            placeholder="50,000+"
                            className="w-32 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                          />
                          <input
                            value={stat.label}
                            onChange={e => {
                              const next = [...draft.aboutStats];
                              next[i] = { ...next[i], label: e.target.value };
                              set('aboutStats', next);
                            }}
                            placeholder="Happy Travelers"
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                          />
                          <button onClick={() => set('aboutStats', draft.aboutStats.filter((_, j) => j !== i))} className="p-2 text-red-400 hover:text-red-600">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      <button
                        onClick={() => set('aboutStats', [...draft.aboutStats, { number: '', label: '' }])}
                        className="flex items-center gap-1.5 text-sm text-orange-600 hover:text-orange-700 font-medium mt-1"
                      >
                        <Plus className="w-4 h-4" />Add Stat
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ── CONTACT ── */}
              {activeTab === 'contact' && (
                <div className="space-y-5">
                  <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><Phone className="w-5 h-5 text-orange-600" />Contact Info</h2>
                  <p className="text-sm text-gray-500 bg-blue-50 border border-blue-200 rounded-lg px-4 py-3">
                    Email, phone, address, and WhatsApp are set in the <strong>General</strong> tab and shared across all pages.
                  </p>
                  <Field label="Office Hours" hint="One line per day/time. Shown on the Contact page.">
                    <Textarea
                      value={draft.contactHours}
                      onChange={v => set('contactHours', v)}
                      rows={4}
                      placeholder={'Monday - Friday: 8AM - 8PM\nSaturday: 9AM - 6PM\nSunday: 10AM - 4PM'}
                    />
                  </Field>
                </div>
              )}

              {/* ── EMAIL ── */}
              {activeTab === 'email' && (
                <div className="space-y-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><Mail className="w-5 h-5 text-orange-600" />Email Settings</h2>
                  <p className="text-sm text-gray-500 bg-blue-50 border border-blue-200 rounded-lg px-4 py-3">
                    Customize how your automated emails look and what they say. These settings apply to booking confirmations, status updates, trip reminders, and review requests.
                  </p>

                  {/* Email Branding */}
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-4">
                    <h3 className="text-sm font-bold text-gray-900">Email Branding</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Field label="Email Logo URL" hint="Appears at the top of emails">
                        <Input value={draft.emailSettings.emailLogoUrl} onChange={v => set('emailSettings', { ...draft.emailSettings, emailLogoUrl: v })} placeholder="https://your-cdn.com/logo.png" />
                        {draft.emailSettings.emailLogoUrl && (
                          <div className="mt-2 p-3 bg-white rounded-lg inline-block">
                            <img src={draft.emailSettings.emailLogoUrl} alt="Email logo preview" className="h-8 object-contain" onError={e => (e.currentTarget.style.display = 'none')} />
                          </div>
                        )}
                      </Field>
                      <Field label="Company Name in Emails">
                        <Input value={draft.emailSettings.emailCompanyName} onChange={v => set('emailSettings', { ...draft.emailSettings, emailCompanyName: v })} placeholder="Bali Adventours" />
                      </Field>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Field label="From Name" hint="Who the email is from">
                        <Input value={draft.emailSettings.emailFromName} onChange={v => set('emailSettings', { ...draft.emailSettings, emailFromName: v })} placeholder="Bali Adventours" />
                      </Field>
                      <Field label="From Email Address">
                        <Input value={draft.emailSettings.emailFromAddress} onChange={v => set('emailSettings', { ...draft.emailSettings, emailFromAddress: v })} placeholder="info@baliadventours.com" type="email" />
                      </Field>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Field label="Reply-To Email">
                        <Input value={draft.emailSettings.emailReplyTo} onChange={v => set('emailSettings', { ...draft.emailSettings, emailReplyTo: v })} placeholder="info@baliadventours.com" type="email" />
                      </Field>
                      <Field label="Brand Color (Hex)" hint="Used for buttons and accents">
                        <div className="flex gap-2">
                          <input
                            type="color"
                            value={draft.emailSettings.emailBrandColor}
                            onChange={e => set('emailSettings', { ...draft.emailSettings, emailBrandColor: e.target.value })}
                            className="w-12 h-10 rounded-lg cursor-pointer"
                          />
                          <Input value={draft.emailSettings.emailBrandColor} onChange={v => set('emailSettings', { ...draft.emailSettings, emailBrandColor: v })} placeholder="#FF9500" />
                        </div>
                      </Field>
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-4">
                    <h3 className="text-sm font-bold text-gray-900">Contact Info in Emails</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <Field label="Phone">
                        <Input value={draft.emailSettings.emailPhone} onChange={v => set('emailSettings', { ...draft.emailSettings, emailPhone: v })} placeholder="+62 123 456 789" />
                      </Field>
                      <Field label="WhatsApp">
                        <Input value={draft.emailSettings.emailWhatsapp} onChange={v => set('emailSettings', { ...draft.emailSettings, emailWhatsapp: v })} placeholder="62123456789" />
                      </Field>
                      <Field label="Website URL">
                        <Input value={draft.emailSettings.emailWebsite} onChange={v => set('emailSettings', { ...draft.emailSettings, emailWebsite: v })} placeholder="https://www.baliadventours.com" />
                      </Field>
                    </div>
                  </div>

                  {/* Booking Confirmation */}
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-5 space-y-4">
                    <h3 className="text-sm font-bold text-gray-900">Booking Confirmation Email</h3>
                    <Field label="Subject Line">
                      <Input value={draft.emailSettings.bookingConfirmationSubject} onChange={v => set('emailSettings', { ...draft.emailSettings, bookingConfirmationSubject: v })} placeholder="Your Booking Confirmation" />
                    </Field>
                    <Field label="Header Message" hint="Appears at the top of the email">
                      <Textarea value={draft.emailSettings.bookingConfirmationHeader} onChange={v => set('emailSettings', { ...draft.emailSettings, bookingConfirmationHeader: v })} rows={2} placeholder="Thank you for booking with us!" />
                    </Field>
                    <Field label="Footer Message" hint="Appears at the bottom">
                      <Textarea value={draft.emailSettings.bookingConfirmationFooter} onChange={v => set('emailSettings', { ...draft.emailSettings, bookingConfirmationFooter: v })} rows={2} placeholder="We look forward to welcoming you!" />
                    </Field>
                  </div>

                  {/* Status Update */}
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-5 space-y-4">
                    <h3 className="text-sm font-bold text-gray-900">Status Update Email</h3>
                    <Field label="Subject Line">
                      <Input value={draft.emailSettings.statusUpdateSubject} onChange={v => set('emailSettings', { ...draft.emailSettings, statusUpdateSubject: v })} placeholder="Your Booking Status Update" />
                    </Field>
                    <Field label="Header Message">
                      <Textarea value={draft.emailSettings.statusUpdateHeader} onChange={v => set('emailSettings', { ...draft.emailSettings, statusUpdateHeader: v })} rows={2} placeholder="Your booking status has been updated." />
                    </Field>
                  </div>

                  {/* Trip Reminder */}
                  <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-xl p-5 space-y-4">
                    <h3 className="text-sm font-bold text-gray-900">Trip Reminder Email</h3>
                    <Field label="Subject Line">
                      <Input value={draft.emailSettings.tripReminderSubject} onChange={v => set('emailSettings', { ...draft.emailSettings, tripReminderSubject: v })} placeholder="Your Trip Reminder" />
                    </Field>
                    <Field label="Header Message">
                      <Textarea value={draft.emailSettings.tripReminderHeader} onChange={v => set('emailSettings', { ...draft.emailSettings, tripReminderHeader: v })} rows={2} placeholder="Your trip is coming up soon!" />
                    </Field>
                  </div>

                  {/* Review Request */}
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-xl p-5 space-y-4">
                    <h3 className="text-sm font-bold text-gray-900">Review Request Email</h3>
                    <Field label="Subject Line">
                      <Input value={draft.emailSettings.reviewRequestSubject} onChange={v => set('emailSettings', { ...draft.emailSettings, reviewRequestSubject: v })} placeholder="We Would Love Your Feedback" />
                    </Field>
                    <Field label="Header Message">
                      <Textarea value={draft.emailSettings.reviewRequestHeader} onChange={v => set('emailSettings', { ...draft.emailSettings, reviewRequestHeader: v })} rows={2} placeholder="We hope you had a wonderful experience!" />
                    </Field>
                  </div>

                  {/* Email Footer */}
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-5 space-y-4">
                    <h3 className="text-sm font-bold text-gray-900">Email Footer</h3>
                    <Field label="Footer Text" hint="General closing message">
                      <Textarea value={draft.emailSettings.emailFooterText} onChange={v => set('emailSettings', { ...draft.emailSettings, emailFooterText: v })} rows={2} placeholder="Thank you for choosing Bali Adventours." />
                    </Field>
                    <Field label="Disclaimer / Unsubscribe Text">
                      <Textarea value={draft.emailSettings.emailFooterDisclaimer} onChange={v => set('emailSettings', { ...draft.emailSettings, emailFooterDisclaimer: v })} rows={3} placeholder="This email was sent because you have a booking with us." />
                    </Field>
                  </div>
                </div>
              )}

              {/* ── TERMS ── */}
              {activeTab === 'terms' && (
                <div className="space-y-5">
                  <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><FileText className="w-5 h-5 text-orange-600" />Terms & Conditions</h2>
                  <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-sm text-amber-800">
                    <strong>HTML supported.</strong> Leave empty to use the built-in default content. If you paste custom HTML, it will replace the default sections. Use standard HTML tags: &lt;p&gt;, &lt;h2&gt;, &lt;ul&gt;, &lt;li&gt;, &lt;strong&gt;, etc.
                  </div>
                  <Field label="Custom Terms Content (HTML)" hint="Leave empty to use built-in default content.">
                    <Textarea
                      value={draft.termsContent}
                      onChange={v => set('termsContent', v)}
                      rows={20}
                      placeholder="<h2>1. Acceptance of Terms</h2><p>By using our services...</p>"
                    />
                  </Field>
                  {draft.termsContent.trim() && (
                    <div>
                      <p className="text-sm font-semibold text-gray-700 mb-2">Live Preview:</p>
                      <div className="border border-gray-200 rounded-xl p-4 prose max-w-none text-gray-600 text-sm overflow-y-auto max-h-64"
                        dangerouslySetInnerHTML={{ __html: draft.termsContent }} />
                    </div>
                  )}
                </div>
              )}

              {/* ── PRIVACY ── */}
              {activeTab === 'privacy' && (
                <div className="space-y-5">
                  <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><Shield className="w-5 h-5 text-orange-600" />Privacy Policy</h2>
                  <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-sm text-amber-800">
                    <strong>HTML supported.</strong> Leave empty to use the built-in default content.
                  </div>
                  <Field label="Custom Privacy Content (HTML)" hint="Leave empty to use built-in default content.">
                    <Textarea
                      value={draft.privacyContent}
                      onChange={v => set('privacyContent', v)}
                      rows={20}
                      placeholder="<h2>1. Information We Collect</h2><p>We collect...</p>"
                    />
                  </Field>
                  {draft.privacyContent.trim() && (
                    <div>
                      <p className="text-sm font-semibold text-gray-700 mb-2">Live Preview:</p>
                      <div className="border border-gray-200 rounded-xl p-4 prose max-w-none text-gray-600 text-sm overflow-y-auto max-h-64"
                        dangerouslySetInnerHTML={{ __html: draft.privacyContent }} />
                    </div>
                  )}
                </div>
              )}

              {/* ── HOMEPAGE ── */}
              {activeTab === 'homepage' && (
                <div className="space-y-8">
                  <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2"><Home className="w-5 h-5 text-orange-600" />Homepage Content</h2>

                  {/* Hero settings */}
                  <div className="bg-orange-50 border border-orange-200 rounded-xl p-5">
                    <p className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <Image className="w-4 h-4 text-orange-600" />Hero Section
                    </p>
                    <div className="space-y-4">
                      <Field label="Hero Background Image URL" hint="Full-width image behind the hero text and search form.">
                        <Input value={draft.heroImageUrl || ''} onChange={v => set('heroImageUrl', v)} placeholder="https://your-cdn.com/hero-image.jpg" />
                        {draft.heroImageUrl && (
                          <div className="mt-2 rounded-xl overflow-hidden h-28 relative">
                            <img src={draft.heroImageUrl} alt="Hero preview" className="w-full h-full object-cover" onError={e => (e.currentTarget.style.display = 'none')} />
                            <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                              <span className="text-white text-xs font-semibold">Hero Preview</span>
                            </div>
                          </div>
                        )}
                      </Field>
                      <Field label="Hero Title" hint="Main headline on the hero section.">
                        <Input value={draft.heroTitle || ''} onChange={v => set('heroTitle', v)} placeholder="Discover Bali's Best Experiences" />
                      </Field>
                      <Field label="Hero Subtitle" hint="Subheading below the main title.">
                        <Input value={draft.heroSubtitle || ''} onChange={v => set('heroSubtitle', v)} placeholder="Book authentic tours and activities with expert local guides" />
                      </Field>
                    </div>
                  </div>

                  {/* Featured Tours picker */}
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-1">Featured Tours</p>
                    <p className="text-xs text-gray-500 mb-3">
                      Select which tours appear in the "Featured Tours" section on the homepage. If none selected, tours marked as "featured" in the database are shown automatically.
                    </p>
                    {tours.length === 0 ? (
                      <p className="text-sm text-gray-400 italic">Loading tours…</p>
                    ) : (
                      <div className="border border-gray-200 rounded-xl overflow-hidden divide-y divide-gray-100 max-h-72 overflow-y-auto">
                        {tours.map(tour => {
                          const checked = draft.featuredTourIds.includes(tour.id);
                          return (
                            <label key={tour.id} className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors ${checked ? 'bg-orange-50' : ''}`}>
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => {
                                  const next = checked
                                    ? draft.featuredTourIds.filter(id => id !== tour.id)
                                    : [...draft.featuredTourIds, tour.id];
                                  set('featuredTourIds', next);
                                }}
                                className="w-4 h-4 accent-orange-600"
                              />
                              {tour.image && <img src={tour.image} alt={tour.title} className="w-10 h-10 rounded-lg object-cover flex-shrink-0" onError={e => (e.currentTarget.style.display='none')} />}
                              <span className="text-sm text-gray-800 font-medium flex-1">{tour.title}</span>
                              {checked && <span className="text-xs text-orange-600 font-semibold">Featured ✓</span>}
                            </label>
                          );
                        })}
                      </div>
                    )}
                    {draft.featuredTourIds.length > 0 && (
                      <button onClick={() => set('featuredTourIds', [])} className="text-xs text-gray-500 hover:text-gray-700 mt-2 underline">
                        Clear selection (use database defaults)
                      </button>
                    )}
                  </div>

                  {/* Featured Articles picker */}
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-1">Featured Articles</p>
                    <p className="text-xs text-gray-500 mb-3">
                      Select which blog articles are highlighted on the homepage. Currently informational — article highlighting coming in the next update.
                    </p>
                    {articles.length === 0 ? (
                      <p className="text-sm text-gray-400 italic">{articles.length === 0 ? 'No articles found or still loading…' : 'No blog posts yet.'}</p>
                    ) : (
                      <div className="border border-gray-200 rounded-xl overflow-hidden divide-y divide-gray-100 max-h-64 overflow-y-auto">
                        {articles.map(article => {
                          const checked = draft.featuredArticleIds.includes(article.id);
                          return (
                            <label key={article.id} className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors ${checked ? 'bg-orange-50' : ''}`}>
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => {
                                  const next = checked
                                    ? draft.featuredArticleIds.filter(id => id !== article.id)
                                    : [...draft.featuredArticleIds, article.id];
                                  set('featuredArticleIds', next);
                                }}
                                className="w-4 h-4 accent-orange-600"
                              />
                              <span className="text-sm text-gray-800 font-medium flex-1">{article.title}</span>
                              {checked && <span className="text-xs text-orange-600 font-semibold">Featured ✓</span>}
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}