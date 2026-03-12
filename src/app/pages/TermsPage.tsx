import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { useSiteSettings } from "../../contexts/SiteSettingsContext";

// Default built-in sections (used when no custom content is saved)
const DEFAULT_SECTIONS = [
  { title: "1. Acceptance of Terms", content: `<p>By accessing and using our website and services, you accept and agree to be bound by these Terms and Conditions. If you do not agree to these terms, please do not use our services.</p><p>We reserve the right to modify these terms at any time. Your continued use of our services after changes are posted constitutes acceptance of the modified terms.</p>` },
  { title: "2. Booking and Reservations", content: `<p><strong>2.1 Booking Process</strong></p><ul><li>All bookings are subject to availability and confirmation</li><li>You must provide accurate and complete information when making a booking</li><li>You must be at least 18 years old to make a booking</li><li>A booking is confirmed only when you receive a confirmation email from us</li></ul><p><strong>2.2 Payment</strong></p><ul><li>Full payment is required at the time of booking unless otherwise specified</li><li>All prices are in USD unless otherwise stated</li></ul>` },
  { title: "3. Cancellation and Refund Policy", content: `<p><strong>3.1 Customer Cancellations</strong></p><ul><li><strong>More than 7 days before tour:</strong> Full refund minus 10% processing fee</li><li><strong>3-7 days before tour:</strong> 50% refund</li><li><strong>Less than 3 days before tour:</strong> No refund</li><li><strong>No-show:</strong> No refund</li></ul>` },
  { title: "4. Tour Participation and Conduct", content: `<p>You must meet any age, health, or fitness requirements specified for each tour. Participants must behave respectfully toward guides, other participants, and local communities. We reserve the right to remove participants who violate our code of conduct without refund.</p>` },
  { title: "5. Liability and Insurance", content: `<p>We strongly recommend purchasing comprehensive travel insurance. Our liability is limited to the cost of the tour booking. Adventure activities carry inherent risks; by participating, you acknowledge and accept these risks.</p>` },
  { title: "6. Contact Information", content: `<p>For questions about these Terms and Conditions, please contact us via the Contact page.</p>` },
];

export default function TermsPage() {
  const { settings } = useSiteSettings();
  const hasCustomContent = settings.termsContent && settings.termsContent.trim().length > 0;

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Hero Section */}
      <section className="bg-gray-50 border-b border-gray-200 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Terms & Conditions</h1>
          <p className="text-lg text-gray-600">Last Updated: March 2026</p>
        </div>
      </section>

      {/* Introduction */}
      <section className="py-8 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-gray-600 leading-relaxed">
            Welcome to {settings.siteName}. These Terms and Conditions govern your use of our website and services. Please read them carefully before making a booking or using our services.
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-8 bg-white border-t border-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {hasCustomContent ? (
            <div
              className="prose max-w-none text-gray-600 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: settings.termsContent }}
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

      {/* Acceptance Notice */}
      <section className="py-12 bg-orange-50 border-t border-orange-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl p-8 border border-orange-200">
            <h3 className="text-xl font-semibold text-gray-900 mb-3">Agreement Acknowledgment</h3>
            <p className="text-gray-600 mb-4">By making a booking or using our services, you acknowledge that you have read, understood, and agree to be bound by these Terms and Conditions, as well as our Privacy Policy.</p>
            <p className="text-sm text-gray-500">If you have any questions or concerns about these terms, please contact us before making a booking.</p>
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="py-12 bg-gray-50 border-t border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Related Pages</h3>
          <div className="flex flex-wrap gap-3">
            <a href="/privacy" className="px-4 py-2 bg-white border border-gray-200 rounded-lg hover:border-gray-900 transition text-sm font-medium">Privacy Policy</a>
            <a href="/contact" className="px-4 py-2 bg-white border border-gray-200 rounded-lg hover:border-gray-900 transition text-sm font-medium">Contact Us</a>
            <a href="/about" className="px-4 py-2 bg-white border border-gray-200 rounded-lg hover:border-gray-900 transition text-sm font-medium">About Us</a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}