import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { Link } from "react-router";
import { Calendar, Clock } from "lucide-react";
import { ImageWithFallback } from "../components/figma/ImageWithFallback";
import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { toast } from "sonner";

interface Blog {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  featured_image: string;
  published_at: string;
  featured: boolean;
  author_id: string;
  blog_category_junction: Array<{
    blog_categories: {
      name: string;
      slug: string;
    };
  }>;
}

export default function BlogListPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [categories, setCategories] = useState<Array<{ name: string; slug: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
    fetchBlogs();
  }, []);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('blog_categories')
        .select('name, slug')
        .order('display_order');

      if (error) throw error;
      setCategories([{ name: 'All', slug: 'all' }, ...(data || [])]);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchBlogs = async () => {
    try {
      const { data, error } = await supabase
        .from('blogs')
        .select(`
          *,
          blog_category_junction (
            blog_categories (name, slug)
          )
        `)
        .eq('status', 'published')
        .lte('published_at', new Date().toISOString())
        .order('published_at', { ascending: false });

      if (error) {
        console.error('Error fetching blogs:', error);
        console.error('Full error details:', JSON.stringify(error, null, 2));
        // If tables don't exist, show empty state instead of crashing
        if (error.message.includes('does not exist') || error.code === '42P01') {
          console.error('❌ Blog tables not created yet!');
          console.error('📋 Run the SQL script in /BLOG_DATABASE_SETUP.sql');
          console.error('📖 See /BLOG_SETUP_INSTRUCTIONS.md for detailed steps');
          toast.error('Blog database tables not set up. Check console for setup instructions.', { duration: 6000 });
        } else {
          console.error('❌ Database query failed. Possible issues:');
          console.error('  1. Posts might be in draft status (run /FIX_BLOG_VISIBILITY.sql)');
          console.error('  2. Invalid author_id references');
          console.error('  3. RLS policies blocking access');
          console.error('📋 Run /DIAGNOSE_BLOG_ISSUE.sql to identify the problem');
          console.error('🔧 Run /FIX_BLOG_VISIBILITY.sql to fix common issues');
        }
        setBlogs([]);
      } else {
        setBlogs(data || []);
        if (!data || data.length === 0) {
          console.log('✅ Blog system is working, but no posts found.');
          console.log('📝 Create posts via: /admin/blogs/new');
          console.log('⚡ Or run sample posts SQL: /BLOG_SAMPLE_POSTS.sql');
          console.log('🔧 If posts exist but not showing, run: /FIX_BLOG_VISIBILITY.sql');
        } else {
          console.log(`✅ Loaded ${data.length} blog post(s)`);
        }
      }
    } catch (error) {
      console.error('Error fetching blogs:', error);
      setBlogs([]);
    } finally {
      setLoading(false);
    }
  };

  const featuredPosts = blogs.filter(post => post.featured);
  const filteredPosts = selectedCategory === "All"
    ? blogs
    : blogs.filter(post =>
        post.blog_category_junction?.some(
          (cat: any) => cat.blog_categories?.name === selectedCategory
        )
      );

  const calculateReadTime = (content: string) => {
    const wordsPerMinute = 200;
    const words = content.split(/\s+/).length;
    const minutes = Math.ceil(words / wordsPerMinute);
    return `${minutes} min read`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Hero Section */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Travel Inspiration
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Discover the best of Bali through our guides, tips, and local insights
          </p>
        </div>
      </section>

      {/* Category Filter */}
      <section className="border-b border-gray-200 sticky top-[72px] bg-white z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 overflow-x-auto py-4 no-scrollbar">
            {categories.map((category) => (
              <button
                key={category.slug}
                onClick={() => setSelectedCategory(category.name)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${
                  selectedCategory === category.name
                    ? "bg-gray-900 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Posts */}
      {selectedCategory === "All" && featuredPosts.length > 0 && (
        <section className="py-12 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-8">Featured Articles</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {featuredPosts.slice(0, 2).map((post) => (
                <Link
                  key={post.id}
                  to={`/blog/${post.slug}`}
                  className="group"
                >
                  <div className="aspect-[16/9] overflow-hidden rounded-2xl mb-4">
                    <ImageWithFallback
                      src={post.featured_image || 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1200&h=800&fit=crop'}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-sm text-gray-600">
                      <span className="font-medium text-gray-900">
                        {post.blog_category_junction?.[0]?.blog_categories?.name || 'Uncategorized'}
                      </span>
                      <span>•</span>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>{formatDate(post.published_at)}</span>
                      </div>
                    </div>
                    <h3 className="text-2xl font-semibold text-gray-900 group-hover:text-gray-700 transition">
                      {post.title}
                    </h3>
                    <p className="text-gray-600 line-clamp-2">
                      {post.excerpt}
                    </p>
                    <div className="flex items-center gap-3 pt-2">
                      <span className="text-sm text-gray-600">{formatDate(post.published_at)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* All Posts Grid */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-semibold text-gray-900 mb-8">
            {selectedCategory === "All" ? "Latest Articles" : selectedCategory}
          </h2>
          {filteredPosts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600">No blog posts found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredPosts.map((post) => (
                <Link
                  key={post.id}
                  to={`/blog/${post.slug}`}
                  className="group bg-white rounded-2xl overflow-hidden hover:shadow-lg transition-shadow"
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <ImageWithFallback
                      src={post.featured_image || 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&h=400&fit=crop'}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-6 space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full font-medium">
                        {post.blog_category_junction?.[0]?.blog_categories?.name || 'Uncategorized'}
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 group-hover:text-gray-700 transition line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-gray-600 line-clamp-3 text-sm">
                      {post.excerpt}
                    </p>
                    <div className="flex items-center gap-1 text-sm text-gray-600 pt-3 border-t border-gray-100">
                      <Clock className="w-4 h-4" />
                      <span>{formatDate(post.published_at)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}