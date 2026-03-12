import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { useSiteSettings } from "../../contexts/SiteSettingsContext";

const DEFAULT_SECTIONS = [
  { title: "1. Information We Collect", content: `<p>We collect personal information (name, email, phone, payment info) when you make a booking, usage data about how you interact with our website, and cookies for site functionality.</p>` },
  { title: "2. How We Use Your Information", content: `<ul><li>To process and manage your tour bookings</li><li>To communicate about your reservations and provide customer support</li><li>To send marketing communications (with your consent)</li><li>To improve our website and services</li><li>To comply with legal obligations</li></ul>` },
  { title: "3. Information Sharing", content: `<p>We may share your information with service providers, tour partners necessary to fulfill your booking, and legal authorities when required. We do not sell your personal information to third parties.</p>` },
  { title: "4. Data Security", content: `<p>We implement SSL encryption, secure servers, regular security audits, and access controls to protect your personal information. No method of transmission is 100% secure.</p>` },
  { title: "5. Your Privacy Rights", content: `<p>You may request access, correction, deletion, or restriction of your personal data. To exercise these rights, please contact us through the Contact page.</p>` },
  { title: "6. Cookies", content: `<p>We use essential, analytics, and preference cookies. You can control cookies through your browser settings, though this may affect website functionality.</p>` },
  { title: "7. Contact Us", content: `<p>If you have questions about this Privacy Policy or our privacy practices, please contact us through the Contact page or by email.</p>` },
];

export default function PrivacyPage() {
  const { settings } = useSiteSettings();
  const hasCustomContent = settings.privacyContent && settings.privacyContent.trim().length > 0;

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Hero Section */}
      <section className="bg-gray-50 border-b border-gray-200 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Privacy Policy</h1>
          <p className="text-lg text-gray-600">Last Updated: March 2026</p>
        </div>
      </section>

      {/* Introduction */}
      <section className="py-8 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-gray-600 leading-relaxed">
            At {settings.siteName}, we are committed to protecting your privacy and ensuring the security of your personal information. This Privacy Policy explains how we collect, use, share, and protect your information when you use our website and services.
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-8 bg-white border-t border-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {hasCustomContent ? (
            <div
              className="prose max-w-none text-gray-600 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: settings.privacyContent }}
            />
          ) : (
            <div className="space-y-12">
              {DEFAULT_SECTIONS.map((section, index) => (
                <div key={index}>
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">{section.title}</h2>
                  <div className="prose max-w-none text-gray-600 leading-relaxed" dangerouslySetInnerHTML={{ __html: section.content }} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Quick Links */}
      <section className="py-12 bg-gray-50 border-t border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Related Policies</h3>
          <div className="flex flex-wrap gap-3">
            <a href="/terms" className="px-4 py-2 bg-white border border-gray-200 rounded-lg hover:border-gray-900 transition text-sm font-medium">Terms & Conditions</a>
            <a href="/contact" className="px-4 py-2 bg-white border border-gray-200 rounded-lg hover:border-gray-900 transition text-sm font-medium">Contact Us</a>
            <a href="/about" className="px-4 py-2 bg-white border border-gray-200 rounded-lg hover:border-gray-900 transition text-sm font-medium">About Us</a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}