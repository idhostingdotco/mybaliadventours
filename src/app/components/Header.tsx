import { Link, useNavigate } from "react-router";
import { Search, Menu, X, User, Heart, Calendar, LogOut, Facebook, Instagram, Twitter, Youtube, Phone, Headphones } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useCustomerAuth } from "../../contexts/CustomerAuthContext";
import { useSiteSettings } from "../../contexts/SiteSettingsContext";
import { ImageWithFallback } from "./figma/ImageWithFallback";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { customer, isAuthenticated, signOut } = useCustomerAuth();
  const { settings } = useSiteSettings();
  const navigate = useNavigate();
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) setTimeout(() => searchRef.current?.focus(), 50);
  }, [searchOpen]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") setSearchOpen(false); };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const handleSignOut = async () => { await signOut(); };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) { navigate(`/tour?q=${encodeURIComponent(searchQuery.trim())}`); setSearchOpen(false); setSearchQuery(""); }
  };

  const siteName = settings.siteName || "Bali Adventours";
  const logoBreak = Math.ceil(siteName.length * 0.4);
  const logoPart1 = siteName.slice(0, logoBreak);
  const logoPart2 = siteName.slice(logoBreak);

  const socials = [
    { icon: Facebook, href: settings.socialFacebook, label: "Facebook" },
    { icon: Instagram, href: settings.socialInstagram, label: "Instagram" },
    { icon: Twitter, href: settings.socialTwitter, label: "Twitter" },
    { icon: Youtube, href: settings.socialYoutube, label: "YouTube" },
  ].filter(s => s.href && s.href !== "");

  const isDark = settings.headerStyle === "dark";
  const navBg = isDark ? "bg-gray-900" : "bg-white";
  const navBorder = isDark ? "border-gray-700" : "border-gray-100";
  const navText = isDark ? "text-gray-200 hover:text-white" : "text-gray-700 hover:text-gray-900";
  const logoMain = isDark ? "text-white" : "text-gray-900";

  return (
    <>
      {/* ── TOP BAR ── */}
      <div className="bg-gray-900 text-gray-300 text-xs hidden md:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between">
          {/* Left: social icons */}
          <div className="flex items-center gap-3">
            {socials.length > 0 ? socials.map(({ icon: Icon, href, label }) => (
              <a key={label} href={href} aria-label={label}
                target={href !== "#" ? "_blank" : undefined} rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors">
                <Icon className="w-3.5 h-3.5" />
              </a>
            )) : (
              <>
                <a href="#" aria-label="Facebook" className="text-gray-400 hover:text-white transition-colors"><Facebook className="w-3.5 h-3.5" /></a>
                <a href="#" aria-label="Instagram" className="text-gray-400 hover:text-white transition-colors"><Instagram className="w-3.5 h-3.5" /></a>
                <a href="#" aria-label="Twitter" className="text-gray-400 hover:text-white transition-colors"><Twitter className="w-3.5 h-3.5" /></a>
                <a href="#" aria-label="YouTube" className="text-gray-400 hover:text-white transition-colors"><Youtube className="w-3.5 h-3.5" /></a>
              </>
            )}
            {settings.phone && (
              <span className="ml-3 flex items-center gap-1 text-gray-400 border-l border-gray-700 pl-3">
                <Phone className="w-3 h-3" />
                {settings.phone}
              </span>
            )}
          </div>
          {/* Right: Login/Sign Up | Support */}
          <div className="flex items-center gap-3">
            {isAuthenticated && customer ? (
              <>
                <Link to="/customer/dashboard" className="text-gray-300 hover:text-white transition-colors flex items-center gap-1">
                  <User className="w-3 h-3" />
                  {customer.full_name?.split(" ")[0]}
                </Link>
                <span className="text-gray-600">|</span>
                <button onClick={handleSignOut} className="text-gray-300 hover:text-white transition-colors flex items-center gap-1">
                  <LogOut className="w-3 h-3" />Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/customer/login" className="text-gray-300 hover:text-white transition-colors">Login</Link>
                <span className="text-gray-600">/</span>
                <Link to="/customer/register" className="bg-orange-600 text-white px-2.5 py-0.5 rounded text-xs font-semibold hover:bg-orange-700 transition-colors">Sign Up</Link>
              </>
            )}
            <span className="text-gray-600">|</span>
            <Link to="/contact" className="text-gray-300 hover:text-white transition-colors flex items-center gap-1">
              <Headphones className="w-3 h-3" />Support
            </Link>
          </div>
        </div>
      </div>

      {/* ── MAIN NAV (sticky) ── */}
      <header className={`${navBg} border-b ${navBorder} sticky top-0 z-50 shadow-sm`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center flex-shrink-0">
              {settings.logoUrl ? (
                <ImageWithFallback src={settings.logoUrl} alt={siteName} className="h-14 w-auto object-contain" />
              ) : (
                <span className={`text-3xl md:text-4xl font-bold tracking-tight ${logoMain}`}>
                  {logoPart1}<span className="text-orange-600">{logoPart2}</span>
                </span>
              )}
            </Link>

            {/* Desktop Nav + Search */}
            <div className="hidden lg:flex items-center gap-1">
              {[["/" ,"Home"], ["/tour","Tours"], ["/blog","Blog"], ["/about","About"], ["/contact","Contact"]].map(([to, label]) => (
                <Link key={to} to={to} className={`px-4 py-2 text-sm font-medium ${navText} transition-colors rounded-lg hover:bg-gray-50`}>{label}</Link>
              ))}
              <div className="w-px h-5 bg-gray-200 mx-2" />
              <button onClick={() => setSearchOpen(true)}
                className={`p-2 rounded-lg ${isDark ? "hover:bg-gray-800 text-gray-300" : "hover:bg-gray-100 text-gray-600"} transition-colors`}
                aria-label="Search">
                <Search className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile controls */}
            <div className="lg:hidden flex items-center gap-2">
              <button onClick={() => setSearchOpen(true)} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                <Search className="w-5 h-5" />
              </button>
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-gray-100 bg-white px-4 pb-6">
            {/* Mobile: top bar info */}
            <div className="flex items-center justify-between py-3 border-b border-gray-100 mb-2 text-xs text-gray-500">
              <div className="flex gap-3">
                <a href="#" className="hover:text-gray-900"><Facebook className="w-4 h-4" /></a>
                <a href="#" className="hover:text-gray-900"><Instagram className="w-4 h-4" /></a>
                <a href="#" className="hover:text-gray-900"><Twitter className="w-4 h-4" /></a>
              </div>
              <div className="flex items-center gap-2">
                {isAuthenticated ? (
                  <Link to="/customer/dashboard" className="text-orange-600 font-medium">My Account</Link>
                ) : (
                  <>
                    <Link to="/customer/login" className="text-gray-600 hover:text-gray-900">Login</Link>
                    <span>/</span>
                    <Link to="/customer/register" className="bg-orange-600 text-white px-2 py-0.5 rounded font-semibold">Sign Up</Link>
                  </>
                )}
              </div>
            </div>
            <nav className="flex flex-col gap-1">
              {[["/" ,"Home"], ["/tour","Tours"], ["/blog","Blog"], ["/about","About"], ["/contact","Contact"]].map(([to, label]) => (
                <Link key={to} to={to} className="px-3 py-3 text-gray-700 hover:bg-gray-50 rounded-lg font-medium"
                  onClick={() => setMobileMenuOpen(false)}>{label}</Link>
              ))}
              <Link to="/contact" className="px-3 py-3 text-gray-500 hover:bg-gray-50 rounded-lg flex items-center gap-2 text-sm"
                onClick={() => setMobileMenuOpen(false)}>
                <Headphones className="w-4 h-4" />Support
              </Link>
              {isAuthenticated && customer && (
                <>
                  <div className="border-t border-gray-100 my-1" />
                  <Link to="/customer/bookings" className="px-3 py-3 text-gray-700 hover:bg-gray-50 rounded-lg flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}><Calendar className="w-4 h-4" />My Bookings</Link>
                  <Link to="/customer/wishlist" className="px-3 py-3 text-gray-700 hover:bg-gray-50 rounded-lg flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}><Heart className="w-4 h-4" />Wishlist</Link>
                  <button onClick={() => { handleSignOut(); setMobileMenuOpen(false); }} className="px-3 py-3 text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2 w-full text-left"><LogOut className="w-4 h-4" />Sign Out</button>
                </>
              )}
            </nav>
          </div>
        )}
      </header>

      {/* ── SEARCH OVERLAY ── */}
      {searchOpen && (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-start justify-center pt-20 px-4"
          onClick={() => setSearchOpen(false)}>
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden"
            onClick={e => e.stopPropagation()}>
            <form onSubmit={handleSearch} className="flex items-center gap-3 px-5 py-4">
              <Search className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <input
                ref={searchRef}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search tours, destinations…"
                className="flex-1 text-lg outline-none text-gray-900 placeholder:text-gray-400"
              />
              {searchQuery && (
                <button type="button" onClick={() => setSearchQuery("")} className="text-gray-400 hover:text-gray-600">
                  <X className="w-4 h-4" />
                </button>
              )}
              <button type="submit" className="bg-orange-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-orange-700 transition-colors">
                Search
              </button>
            </form>
            <div className="border-t border-gray-100 px-5 py-3 bg-gray-50 flex flex-wrap gap-2">
              <span className="text-xs text-gray-400 mr-1 self-center">Popular:</span>
              {["Ubud Culture", "Bali Adventure", "Temple Tour", "Nusa Penida", "Cooking Class"].map(tag => (
                <button key={tag} onClick={() => { setSearchQuery(tag); }} className="text-xs bg-white border border-gray-200 text-gray-600 px-3 py-1 rounded-full hover:border-orange-400 hover:text-orange-600 transition-colors">{tag}</button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}