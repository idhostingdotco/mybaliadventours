import { Link } from "react-router";
import { Facebook, Instagram, Twitter, Youtube, Mail, Phone, MapPin } from "lucide-react";
import { WhatsAppWidget } from "./WhatsAppWidget";
import { useSiteSettings } from "../../contexts/SiteSettingsContext";

export function Footer() {
  const { settings } = useSiteSettings();

  const isLight = settings.footerStyle === 'light';
  const bg = isLight ? 'bg-gray-50' : 'bg-gray-900';
  const text = isLight ? 'text-gray-600' : 'text-gray-300';
  const textMuted = isLight ? 'text-gray-500' : 'text-gray-400';
  const heading = isLight ? 'text-gray-900' : 'text-white';
  const logoColor = isLight ? 'text-gray-900' : 'text-white';
  const socialBg = isLight ? 'bg-gray-200 hover:bg-orange-600 hover:text-white' : 'bg-gray-800 hover:bg-orange-600';
  const linkHover = isLight ? 'hover:text-gray-900' : 'hover:text-white';
  const divider = isLight ? 'border-gray-200' : 'border-gray-800';

  const siteName = settings.siteName || 'Bali Adventours';
  const logoBreak = Math.ceil(siteName.length * 0.4);
  const logoPart1 = siteName.slice(0, logoBreak);
  const logoPart2 = siteName.slice(logoBreak);

  const addressLines = (settings.address || 'Jl. Raya Ubud No. 123\nUbud, Bali 80571, Indonesia').split('\n');

  const socials = [
    { icon: Facebook, href: settings.socialFacebook, label: 'Facebook' },
    { icon: Instagram, href: settings.socialInstagram, label: 'Instagram' },
    { icon: Twitter, href: settings.socialTwitter, label: 'Twitter' },
    { icon: Youtube, href: settings.socialYoutube, label: 'YouTube' },
  ].filter(s => s.href && s.href !== '');

  return (
    <footer className={`${bg} ${text}`}>
      <WhatsAppWidget />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Company Info */}
          <div className="lg:col-span-1">
            <Link to="/" className="inline-block mb-6">
              {settings.logoUrl ? (
                <img src={settings.logoUrl} alt={siteName} className="h-16 w-auto object-contain brightness-0 invert" />
              ) : (
                <span className={`text-4xl md:text-5xl font-bold tracking-tight ${logoColor}`}>
                  {logoPart1}<span className="text-orange-500">{logoPart2}</span>
                </span>
              )}
            </Link>
            <p className={`${textMuted} mb-6 leading-relaxed`}>{settings.tagline}</p>
            {socials.length > 0 && (
              <div className="flex gap-3">
                {socials.map(({ icon: Icon, href, label }) => (
                  <a key={label} href={href} className={`w-10 h-10 ${socialBg} rounded-lg flex items-center justify-center transition-colors`} aria-label={label} target={href !== '#' ? '_blank' : undefined} rel="noopener noreferrer">
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div>
            <h4 className={`${heading} mb-6`}>Quick Links</h4>
            <ul className="space-y-3">
              {[['/', 'Home'], ['/tour', 'Tours'], ['/blog', 'Blog'], ['/about', 'About Us'], ['/contact', 'Contact']].map(([to, label]) => (
                <li key={to}><Link to={to} className={`${textMuted} ${linkHover} transition-colors`}>{label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Tour Categories */}
          <div>
            <h4 className={`${heading} mb-6`}>Tour Categories</h4>
            <ul className="space-y-3">
              {['Adventure Tours', 'Cultural Tours', 'Beach & Water Sports', 'Wellness & Spa', 'Island Hopping'].map(cat => (
                <li key={cat}><Link to="/tour" className={`${textMuted} ${linkHover} transition-colors`}>{cat}</Link></li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className={`${heading} mb-6`}>Contact Us</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <span className={`${textMuted} leading-relaxed`}>
                  {addressLines.map((line, i) => (
                    <span key={i}>{line}{i < addressLines.length - 1 ? <br /> : null}</span>
                  ))}
                </span>
              </li>
              {settings.phone && (
                <li className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-orange-600 flex-shrink-0" />
                  <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className={`${textMuted} ${linkHover} transition-colors`}>{settings.phone}</a>
                </li>
              )}
              {settings.email && (
                <li className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-orange-600 flex-shrink-0" />
                  <a href={`mailto:${settings.email}`} className={`${textMuted} ${linkHover} transition-colors`}>{settings.email}</a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className={`border-t ${divider} mt-12 pt-8`}>
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className={`${textMuted} text-sm`}>
              &copy; {new Date().getFullYear()} {siteName}. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm">
              <Link to="/privacy" className={`${textMuted} ${linkHover} transition-colors`}>Privacy Policy</Link>
              <Link to="/terms" className={`${textMuted} ${linkHover} transition-colors`}>Terms & Conditions</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}