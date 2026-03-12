import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { projectId, publicAnonKey } from '../../utils/supabase/info';

const SERVER_URL = `https://${projectId}.supabase.co/functions/v1/make-server-f68efdf5`;

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SiteStat {
  number: string;
  label: string;
}

export type ColorTheme = 'orange' | 'blue' | 'green' | 'purple' | 'teal' | 'red';
export type FontFamily = 'inter' | 'poppins' | 'lato' | 'montserrat' | 'raleway' | 'playfair';
export type HeaderStyle = 'white' | 'dark';
export type FooterStyle = 'dark' | 'light';

export interface EmailSettings {
  // Email branding
  emailLogoUrl: string;
  emailCompanyName: string;
  emailFromName: string;
  emailFromAddress: string;
  emailReplyTo: string;
  emailBrandColor: string;
  // Contact info in emails
  emailPhone: string;
  emailWhatsapp: string;
  emailWebsite: string;
  // Booking confirmation
  bookingConfirmationSubject: string;
  bookingConfirmationHeader: string;
  bookingConfirmationFooter: string;
  // Status update emails
  statusUpdateSubject: string;
  statusUpdateHeader: string;
  // Trip reminder
  tripReminderSubject: string;
  tripReminderHeader: string;
  // Review request
  reviewRequestSubject: string;
  reviewRequestHeader: string;
  // Email footer
  emailFooterText: string;
  emailFooterDisclaimer: string;
}

export interface SiteSettings {
  // General
  siteName: string;
  tagline: string;
  logoUrl: string;
  email: string;
  phone: string;
  address: string;
  whatsapp: string;
  // Social
  socialFacebook: string;
  socialInstagram: string;
  socialTwitter: string;
  socialYoutube: string;
  socialTiktok: string;
  // Appearance
  colorTheme: ColorTheme;
  fontFamily: FontFamily;
  headerStyle: HeaderStyle;
  footerStyle: FooterStyle;
  // Hero section
  heroImageUrl: string;
  heroTitle: string;
  heroSubtitle: string;
  // About page
  aboutHeroTitle: string;
  aboutHeroSubtitle: string;
  aboutStory: string;
  aboutStats: SiteStat[];
  // Contact page
  contactHours: string;
  // Legal pages (empty = show built-in hardcoded content)
  termsContent: string;
  privacyContent: string;
  // Homepage
  featuredTourIds: string[];
  featuredArticleIds: string[];
  // Email settings
  emailSettings: EmailSettings;
}

// ─── Defaults ─────────────────────────────────────────────────────────────────

export const SITE_DEFAULTS: SiteSettings = {
  siteName: 'Bali Adventours',
  tagline: 'Your trusted partner for authentic Bali experiences. Creating unforgettable memories with expert local guides.',
  logoUrl: '',
  email: 'info@baliadventours.com',
  phone: '+62 123 456 789',
  address: 'Jl. Raya Ubud No. 123\nUbud, Bali 80571, Indonesia',
  whatsapp: '62123456789',
  socialFacebook: '#',
  socialInstagram: '#',
  socialTwitter: '#',
  socialYoutube: '#',
  socialTiktok: '',
  colorTheme: 'orange',
  fontFamily: 'inter',
  headerStyle: 'white',
  footerStyle: 'dark',
  heroImageUrl: 'https://images.unsplash.com/photo-1557447504-a2bd91cd92c5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920',
  heroTitle: "Discover Bali's Best Experiences",
  heroSubtitle: 'Book authentic tours and activities with expert local guides',
  aboutHeroTitle: 'About Bali Adventours',
  aboutHeroSubtitle: 'Your trusted partner for authentic Bali experiences since 2011',
  aboutStory: `Bali Adventours was born from a simple dream: to share the authentic beauty of Bali with travelers from around the world. Founded in 2011 by Made Wirata, a passionate Balinese local, we started with just a handful of tours and a commitment to showcasing the real Bali—beyond the tourist hotspots.\n\nOver the years, we've grown into Bali's leading tour operator, but our core values remain unchanged. We believe in creating meaningful connections between travelers and local communities, preserving Bali's rich cultural heritage, and protecting its stunning natural environment.\n\nToday, our team of expert local guides and travel enthusiasts continues to craft unforgettable experiences that blend adventure, culture, and authentic Balinese hospitality. Every tour we offer is designed with care, ensuring you discover the true spirit of the Island of Gods.`,
  aboutStats: [
    { number: '50,000+', label: 'Happy Travelers' },
    { number: '500+', label: 'Tours Completed' },
    { number: '15+', label: 'Years Experience' },
    { number: '4.9/5', label: 'Average Rating' },
  ],
  contactHours: 'Monday - Friday: 8AM - 8PM\nSaturday: 9AM - 6PM\nSunday: 10AM - 4PM',
  termsContent: '',
  privacyContent: '',
  featuredTourIds: [],
  featuredArticleIds: [],
  emailSettings: {
    // Email branding
    emailLogoUrl: '',
    emailCompanyName: 'Bali Adventours',
    emailFromName: 'Bali Adventours',
    emailFromAddress: 'info@baliadventours.com',
    emailReplyTo: 'info@baliadventours.com',
    emailBrandColor: '#FF9500',
    // Contact info in emails
    emailPhone: '+62 123 456 789',
    emailWhatsapp: '62123456789',
    emailWebsite: 'https://www.baliadventours.com',
    // Booking confirmation
    bookingConfirmationSubject: 'Your Booking Confirmation',
    bookingConfirmationHeader: 'Thank you for booking with Bali Adventours!',
    bookingConfirmationFooter: 'We look forward to welcoming you to Bali!',
    // Status update emails
    statusUpdateSubject: 'Your Booking Status Update',
    statusUpdateHeader: 'Your booking status has been updated.',
    // Trip reminder
    tripReminderSubject: 'Your Trip Reminder',
    tripReminderHeader: 'Your trip is coming up soon!',
    // Review request
    reviewRequestSubject: 'We Would Love Your Feedback',
    reviewRequestHeader: 'We hope you had a wonderful experience with us!',
    // Email footer
    emailFooterText: 'Thank you for choosing Bali Adventours.',
    emailFooterDisclaimer: 'This email was sent because you have a booking with us.',
  },
};

// ─── Color theme palettes ─────────────────────────────────────────────────────

const COLOR_PALETTES: Record<ColorTheme, Record<string, string>> = {
  orange: {
    '50': '#fff7ed', '100': '#ffedd5', '200': '#fed7aa', '300': '#fdba74',
    '400': '#fb923c', '500': '#f97316', '600': '#ea580c', '700': '#c2410c',
    '800': '#9a3412', '900': '#7c2d12',
  },
  blue: {
    '50': '#eff6ff', '100': '#dbeafe', '200': '#bfdbfe', '300': '#93c5fd',
    '400': '#60a5fa', '500': '#3b82f6', '600': '#2563eb', '700': '#1d4ed8',
    '800': '#1e40af', '900': '#1e3a8a',
  },
  green: {
    '50': '#f0fdf4', '100': '#dcfce7', '200': '#bbf7d0', '300': '#86efac',
    '400': '#4ade80', '500': '#22c55e', '600': '#16a34a', '700': '#15803d',
    '800': '#166534', '900': '#14532d',
  },
  purple: {
    '50': '#faf5ff', '100': '#f3e8ff', '200': '#e9d5ff', '300': '#d8b4fe',
    '400': '#c084fc', '500': '#a855f7', '600': '#9333ea', '700': '#7e22ce',
    '800': '#6b21a8', '900': '#581c87',
  },
  teal: {
    '50': '#f0fdfa', '100': '#ccfbf1', '200': '#99f6e4', '300': '#5eead4',
    '400': '#2dd4bf', '500': '#14b8a6', '600': '#0d9488', '700': '#0f766e',
    '800': '#115e59', '900': '#134e4a',
  },
  red: {
    '50': '#fef2f2', '100': '#fee2e2', '200': '#fecaca', '300': '#fca5a5',
    '400': '#f87171', '500': '#ef4444', '600': '#dc2626', '700': '#b91c1c',
    '800': '#991b1b', '900': '#7f1d1d',
  },
};

const FONT_IMPORTS: Record<FontFamily, string> = {
  inter: '',
  poppins: 'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap',
  lato: 'https://fonts.googleapis.com/css2?family=Lato:wght@300;400;700;900&display=swap',
  montserrat: 'https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700;800&display=swap',
  raleway: 'https://fonts.googleapis.com/css2?family=Raleway:wght@300;400;500;600;700;800&display=swap',
  playfair: 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700;800&display=swap',
};

const FONT_STACKS: Record<FontFamily, string> = {
  inter: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  poppins: "'Poppins', sans-serif",
  lato: "'Lato', sans-serif",
  montserrat: "'Montserrat', sans-serif",
  raleway: "'Raleway', sans-serif",
  playfair: "'Playfair Display', Georgia, serif",
};

// ─── CSS injection ────────────────────────────────────────────────────────────

function buildBrandCSS(theme: ColorTheme, font: FontFamily): string {
  const p = COLOR_PALETTES[theme];
  const isOrange = theme === 'orange';

  // Only inject overrides if not the default orange
  const colorCSS = isOrange ? '' : `
/* Override Tailwind orange colors with selected theme */
:root {
  --color-orange-50: ${p['50']};
  --color-orange-100: ${p['100']};
  --color-orange-200: ${p['200']};
  --color-orange-300: ${p['300']};
  --color-orange-400: ${p['400']};
  --color-orange-500: ${p['500']};
  --color-orange-600: ${p['600']};
  --color-orange-700: ${p['700']};
  --color-orange-800: ${p['800']};
  --color-orange-900: ${p['900']};
}

/* Text colors */
.text-orange-50 { color: ${p['50']} !important; }
.text-orange-100 { color: ${p['100']} !important; }
.text-orange-200 { color: ${p['200']} !important; }
.text-orange-300 { color: ${p['300']} !important; }
.text-orange-400 { color: ${p['400']} !important; }
.text-orange-500 { color: ${p['500']} !important; }
.text-orange-600 { color: ${p['600']} !important; }
.text-orange-700 { color: ${p['700']} !important; }
.text-orange-800 { color: ${p['800']} !important; }
.text-orange-900 { color: ${p['900']} !important; }

/* Background colors */
.bg-orange-50 { background-color: ${p['50']} !important; }
.bg-orange-100 { background-color: ${p['100']} !important; }
.bg-orange-200 { background-color: ${p['200']} !important; }
.bg-orange-300 { background-color: ${p['300']} !important; }
.bg-orange-400 { background-color: ${p['400']} !important; }
.bg-orange-500 { background-color: ${p['500']} !important; }
.bg-orange-600 { background-color: ${p['600']} !important; }
.bg-orange-700 { background-color: ${p['700']} !important; }
.bg-orange-800 { background-color: ${p['800']} !important; }
.bg-orange-900 { background-color: ${p['900']} !important; }

/* Border colors */
.border-orange-50 { border-color: ${p['50']} !important; }
.border-orange-100 { border-color: ${p['100']} !important; }
.border-orange-200 { border-color: ${p['200']} !important; }
.border-orange-300 { border-color: ${p['300']} !important; }
.border-orange-400 { border-color: ${p['400']} !important; }
.border-orange-500 { border-color: ${p['500']} !important; }
.border-orange-600 { border-color: ${p['600']} !important; }
.border-orange-700 { border-color: ${p['700']} !important; }
.border-orange-800 { border-color: ${p['800']} !important; }
.border-orange-900 { border-color: ${p['900']} !important; }

/* Additional utilities */
.fill-orange-600 { fill: ${p['600']} !important; }
.ring-orange-500 { --tw-ring-color: ${p['500']} !important; }
.accent-orange-600 { accent-color: ${p['600']} !important; }

/* Hover states */
.hover\\:bg-orange-50:hover { background-color: ${p['50']} !important; }
.hover\\:bg-orange-600:hover { background-color: ${p['600']} !important; }
.hover\\:bg-orange-700:hover { background-color: ${p['700']} !important; }
.hover\\:text-orange-600:hover { color: ${p['600']} !important; }
.hover\\:text-orange-700:hover { color: ${p['700']} !important; }
.hover\\:border-orange-400:hover { border-color: ${p['400']} !important; }
.hover\\:border-orange-500:hover { border-color: ${p['500']} !important; }

/* Focus states */
.focus\\:border-orange-500:focus { border-color: ${p['500']} !important; }
.focus\\:ring-orange-500:focus { --tw-ring-color: ${p['500']} !important; }

/* Gradients */
.from-orange-50 { --tw-gradient-from: ${p['50']} !important; --tw-gradient-to: ${p['50']}00 !important; --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to) !important; }
.from-orange-500 { --tw-gradient-from: ${p['500']} !important; --tw-gradient-to: ${p['500']}00 !important; --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to) !important; }
.from-orange-600 { --tw-gradient-from: ${p['600']} !important; --tw-gradient-to: ${p['600']}00 !important; --tw-gradient-stops: var(--tw-gradient-from), var(--tw-gradient-to) !important; }
.to-orange-100 { --tw-gradient-to: ${p['100']} !important; }
.to-orange-600 { --tw-gradient-to: ${p['600']} !important; }
.to-orange-700 { --tw-gradient-to: ${p['700']} !important; }
`;

  const isInter = font === 'inter';
  const fontCSS = isInter ? '' : `body, button, input, select, textarea { font-family: ${FONT_STACKS[font]} !important; }`;

  return colorCSS + fontCSS;
}

function injectFontLink(font: FontFamily) {
  const existing = document.getElementById('site-font-link');
  if (existing) existing.remove();
  const url = FONT_IMPORTS[font];
  if (!url) return;
  const link = document.createElement('link');
  link.id = 'site-font-link';
  link.rel = 'stylesheet';
  link.href = url;
  document.head.appendChild(link);
}

function injectBrandStyles(theme: ColorTheme, font: FontFamily) {
  injectFontLink(font);
  const css = buildBrandCSS(theme, font);
  let el = document.getElementById('site-brand-styles');
  if (!el) {
    el = document.createElement('style');
    el.id = 'site-brand-styles';
    document.head.appendChild(el);
  }
  el.textContent = css;
  console.log(`[SiteSettings] Injected theme CSS for "${theme}"`, { cssLength: css.length });
}

// ─── Context ─────────────────────────────────────────────────────────────────

interface SiteSettingsContextValue {
  settings: SiteSettings;
  loading: boolean;
  saveSettings: (patch: Partial<SiteSettings>) => Promise<void>;
  refreshSettings: () => Promise<void>;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue>({
  settings: SITE_DEFAULTS,
  loading: true,
  saveSettings: async () => {},
  refreshSettings: async () => {},
});

export function SiteSettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(SITE_DEFAULTS);
  const [loading, setLoading] = useState(true);

  const applySettings = useCallback((raw: Partial<SiteSettings>) => {
    const merged: SiteSettings = { ...SITE_DEFAULTS, ...raw };
    setSettings(merged);
    injectBrandStyles(merged.colorTheme, merged.fontFamily);
  }, []);

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch(`${SERVER_URL}/site-settings`, {
        headers: { Authorization: `Bearer ${publicAnonKey}` },
      });
      const { data } = await res.json();
      applySettings(data || {});
    } catch (err) {
      console.error('SiteSettings: failed to load', err);
      applySettings({});
    } finally {
      setLoading(false);
    }
  }, [applySettings]);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const saveSettings = useCallback(async (patch: Partial<SiteSettings>) => {
    const next = { ...settings, ...patch };
    applySettings(next);
    await fetch(`${SERVER_URL}/site-settings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${publicAnonKey}`,
      },
      body: JSON.stringify(next),
    });
  }, [settings, applySettings]);

  return (
    <SiteSettingsContext.Provider value={{ settings, loading, saveSettings, refreshSettings: fetchSettings }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}