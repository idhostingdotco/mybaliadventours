import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { MapPin, Phone, Mail, Clock, Send, MessageCircle } from "lucide-react";
import { useState } from "react";
import { useSiteSettings } from "../../contexts/SiteSettingsContext";

export default function ContactPage() {
  const { settings } = useSiteSettings();
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => { setSubmitted(false); setFormData({ name: "", email: "", phone: "", subject: "", message: "" }); }, 3000);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const addressLines = (settings.address || 'Jl. Raya Ubud No. 123\nUbud, Bali 80571, Indonesia').split('\n');
  const hoursLines = (settings.contactHours || 'Monday - Friday: 8AM - 8PM\nSaturday: 9AM - 6PM\nSunday: 10AM - 4PM').split('\n');

  const contactInfo = [
    { icon: MapPin, title: "Visit Us", details: addressLines },
    { icon: Phone, title: "Call Us", details: [settings.phone || '+62 123 456 789', 'WhatsApp Available'] },
    { icon: Mail, title: "Email Us", details: [settings.email || 'info@baliadventours.com'] },
    { icon: Clock, title: "Office Hours", details: hoursLines },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-orange-600 to-orange-700 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Get in Touch</h1>
          <p className="text-xl text-orange-100 max-w-2xl mx-auto">Have questions? We're here to help you plan your perfect Bali adventure</p>
        </div>
      </section>

      {/* Contact Info Cards */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {contactInfo.map((info, index) => (
              <div key={index} className="bg-white rounded-2xl p-6 hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mb-4">
                  <info.icon className="w-6 h-6 text-orange-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">{info.title}</h3>
                <div className="space-y-1">
                  {info.details.map((detail, idx) => <p key={idx} className="text-gray-600 text-sm">{detail}</p>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Contact Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Form */}
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Send Us a Message</h2>
              <p className="text-gray-600 mb-8">Fill out the form below and we'll get back to you within 24 hours</p>
              {submitted && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-green-800 font-medium">✓ Thank you! Your message has been sent successfully.</p>
                </div>
              )}
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-900 mb-2">Full Name *</label>
                    <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500" placeholder="John Doe" />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-900 mb-2">Email Address *</label>
                    <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} required className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500" placeholder="john@example.com" />
                  </div>
                </div>
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-900 mb-2">Phone Number</label>
                  <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500" placeholder={settings.phone || '+62 123 456 789'} />
                </div>
                <div>
                  <label htmlFor="subject" className="block text-sm font-medium text-gray-900 mb-2">Subject *</label>
                  <select id="subject" name="subject" value={formData.subject} onChange={handleChange} required className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500">
                    <option value="">Select a subject</option>
                    <option value="booking">Tour Booking Inquiry</option>
                    <option value="custom">Custom Tour Request</option>
                    <option value="support">Customer Support</option>
                    <option value="partnership">Partnership Opportunity</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-gray-900 mb-2">Message *</label>
                  <textarea id="message" name="message" value={formData.message} onChange={handleChange} required rows={6} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500 resize-none" placeholder="Tell us about your inquiry..." />
                </div>
                <button type="submit" className="w-full bg-orange-600 text-white px-8 py-4 rounded-lg hover:bg-orange-700 transition font-semibold flex items-center justify-center gap-2">
                  <Send className="w-5 h-5" />Send Message
                </button>
              </form>
            </div>

            {/* Additional Info */}
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Why Contact Us?</h2>
              <div className="space-y-6 mb-8">
                {[{ icon: MessageCircle, title: "Quick Response", desc: "We typically respond to all inquiries within 24 hours, often much faster." }, { icon: Phone, title: "Expert Advice", desc: "Our team of local experts can help you plan the perfect itinerary." }, { icon: Mail, title: "Custom Solutions", desc: "Need a custom tour? We'll create a personalized experience just for you." }].map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="flex gap-4">
                    <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Icon className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
                      <p className="text-gray-600 text-sm">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-gray-100 rounded-2xl overflow-hidden h-64 mb-6">
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <div className="text-center">
                    <MapPin className="w-12 h-12 mx-auto mb-2" />
                    <p className="text-sm">Map Location</p>
                    <p className="text-xs">{addressLines[addressLines.length - 1] || 'Bali, Indonesia'}</p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Frequently Asked Questions</h3>
                <p className="text-gray-600 text-sm mb-4">Find quick answers to common questions about bookings, tours, and policies.</p>
                <a href="#" className="inline-block text-orange-600 hover:text-orange-700 font-medium text-sm">View FAQ →</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Alternative Contact Methods */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Prefer Other Contact Methods?</h2>
          <p className="text-gray-600 mb-8">We're available on multiple platforms</p>
          <div className="flex flex-wrap justify-center gap-4">
            {settings.whatsapp && <a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener noreferrer" className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium">WhatsApp</a>}
            {settings.socialFacebook && settings.socialFacebook !== '#' && <a href={settings.socialFacebook} target="_blank" rel="noopener noreferrer" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium">Facebook Messenger</a>}
            {settings.socialInstagram && settings.socialInstagram !== '#' && <a href={settings.socialInstagram} target="_blank" rel="noopener noreferrer" className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-medium">Instagram DM</a>}
            <button className="px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition font-medium">Live Chat</button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}