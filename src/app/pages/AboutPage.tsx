import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { Heart, Users, Award, Globe, Shield, Leaf } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { useSiteSettings } from "../../contexts/SiteSettingsContext";

export default function AboutPage() {
  const { settings } = useSiteSettings();

  const storyParagraphs = (settings.aboutStory || '').split('\n\n').filter(Boolean);
  const stats = settings.aboutStats?.length > 0 ? settings.aboutStats : [
    { number: "50,000+", label: "Happy Travelers" },
    { number: "500+", label: "Tours Completed" },
    { number: "15+", label: "Years Experience" },
    { number: "4.9/5", label: "Average Rating" }
  ];

  const values = [
    { icon: Heart, title: "Passion for Travel", description: "We're passionate about creating unforgettable travel experiences that connect you with Bali's authentic beauty and culture." },
    { icon: Users, title: "Local Expertise", description: "Our team of local experts brings insider knowledge and genuine connections to every tour we offer." },
    { icon: Award, title: "Quality Service", description: "We're committed to excellence in every detail, from tour planning to customer support." },
    { icon: Globe, title: "Sustainable Tourism", description: "We believe in responsible travel that benefits local communities and preserves Bali's natural beauty." },
    { icon: Shield, title: "Safety First", description: "Your safety and comfort are our top priorities, with fully licensed guides and comprehensive insurance." },
    { icon: Leaf, title: "Eco-Friendly", description: "We minimize our environmental impact and support conservation initiatives across Bali." }
  ];

  const team = [
    { name: "Made Wirata", role: "Founder & CEO", image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop", bio: "Born and raised in Ubud, Made has 15 years of experience in Bali's tourism industry." },
    { name: "Sarah Anderson", role: "Operations Director", image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop", bio: "Australian expat with a passion for adventure travel and sustainable tourism practices." },
    { name: "Ketut Darma", role: "Head Guide", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop", bio: "Expert guide specializing in cultural tours and temple ceremonies across Bali." },
    { name: "Emma Chen", role: "Marketing Manager", image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop", bio: "Digital marketing specialist focused on sharing Bali's stories with the world." }
  ];

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Hero Section */}
      <section className="relative h-[400px] flex items-center justify-center bg-gradient-to-r from-orange-600 to-orange-700">
        <div className="absolute inset-0 opacity-10">
          <ImageWithFallback src="https://images.unsplash.com/photo-1690723026351-d3ed132fe47c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080" alt="Team" className="w-full h-full object-cover" />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center text-white">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{settings.aboutHeroTitle}</h1>
          <p className="text-xl md:text-2xl text-orange-100">{settings.aboutHeroSubtitle}</p>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-orange-600 mb-2">{stat.number}</div>
                <div className="text-gray-600 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Story Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Story</h2>
              <div className="space-y-4 text-gray-600 leading-relaxed">
                {storyParagraphs.length > 0 ? storyParagraphs.map((p, i) => <p key={i}>{p}</p>) : (
                  <p>We are passionate about sharing the authentic beauty of Bali with travelers from around the world.</p>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="aspect-square overflow-hidden rounded-2xl">
                <ImageWithFallback src="https://images.unsplash.com/photo-1608335715837-1994a535d5c3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080" alt="Bali landscape" className="w-full h-full object-cover" />
              </div>
              <div className="aspect-square overflow-hidden rounded-2xl mt-8">
                <ImageWithFallback src="https://images.unsplash.com/photo-1615804608072-29d3d68d6fa1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080" alt="Temple ceremony" className="w-full h-full object-cover" />
              </div>
              <div className="aspect-square overflow-hidden rounded-2xl -mt-8 col-span-2">
                <ImageWithFallback src="https://images.unsplash.com/photo-1739862836639-4b9f649f37cb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1080" alt="Beach sunset" className="w-full h-full object-cover" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Values</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">These core values guide everything we do and shape every experience we create</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {values.map((value, index) => (
              <div key={index} className="bg-gray-50 rounded-2xl p-6 hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mb-4">
                  <value.icon className="w-6 h-6 text-orange-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{value.title}</h3>
                <p className="text-gray-600">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Meet Our Team</h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">Passionate locals and travel experts dedicated to creating your perfect Bali adventure</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, index) => (
              <div key={index} className="bg-white rounded-2xl overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-square overflow-hidden">
                  <ImageWithFallback src={member.image} alt={member.name} className="w-full h-full object-cover" />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-1">{member.name}</h3>
                  <div className="text-orange-600 font-medium mb-3">{member.role}</div>
                  <p className="text-gray-600 text-sm">{member.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-orange-600 to-orange-700">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready to Explore Bali With Us?</h2>
          <p className="text-xl text-orange-100 mb-8">Join thousands of happy travelers who've discovered the real Bali</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/tour" className="inline-block bg-white text-orange-600 px-8 py-4 rounded-lg hover:bg-gray-50 transition font-semibold text-lg">Browse Tours</a>
            <a href="/contact" className="inline-block bg-transparent border-2 border-white text-white px-8 py-4 rounded-lg hover:bg-white hover:text-orange-600 transition font-semibold text-lg">Contact Us</a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}