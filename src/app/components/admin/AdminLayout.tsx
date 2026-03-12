import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router';
import { useAuth } from '../../../contexts/AuthContext';
import {
  LayoutDashboard,
  Compass,
  Calendar,
  Star,
  FileText,
  CreditCard,
  LogOut,
  Menu,
  X,
  User,
  ChevronLeft,
  ChevronRight,
  Users,
  Package,
  BarChart2,
  MessageCircle,
  Settings,
  CalendarDays,
} from 'lucide-react';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const navigation = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Analytics', href: '/admin/analytics', icon: BarChart2 },
  { name: 'Schedule Calendar', href: '/admin/schedule-calendar', icon: CalendarDays },
  { name: 'Tours', href: '/admin/tours', icon: Compass },
  { name: 'Bookings', href: '/admin/bookings', icon: Calendar },
  { name: 'Reviews', href: '/admin/reviews', icon: Star },
  { name: 'Add-ons', href: '/admin/addons', icon: Package },
  { name: 'Blog Posts', href: '/admin/blogs', icon: FileText },
  { name: 'Users', href: '/admin/users', icon: Users },
  { name: 'Communications', href: '/admin/communications', icon: MessageCircle },
  { name: 'Payment Settings', href: '/admin/payment-settings', icon: CreditCard },
  { name: 'Site Settings', href: '/admin/site-settings', icon: Settings },
];

export function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedSidebar, setExpandedSidebar] = useState(true);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-gray-900/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block fixed top-0 left-0 z-50 h-full bg-white border-r border-gray-200 transition-all duration-300 ${
          expandedSidebar ? 'w-64' : 'w-20'
        }`}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-gray-200">
          {expandedSidebar ? (
            <Link to="/admin/dashboard">
              <span className="text-lg font-semibold text-gray-900">
                Bali<span className="text-orange-600">Adventours</span>
              </span>
            </Link>
          ) : (
            <Link to="/admin/dashboard" className="mx-auto">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
                <Compass className="w-6 h-6 text-white" />
              </div>
            </Link>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto h-[calc(100vh-8rem)]">
          {expandedSidebar && (
            <div className="px-3 mb-3">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Management
              </p>
            </div>
          )}
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href || location.pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all ${
                  isActive
                    ? 'bg-orange-50 text-orange-600'
                    : 'text-gray-700 hover:bg-gray-50'
                } ${!expandedSidebar ? 'justify-center' : ''}`}
                title={!expandedSidebar ? item.name : ''}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {expandedSidebar && <span className="text-sm font-medium">{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User Profile & Toggle */}
        <div className="border-t border-gray-200 p-3">
          {expandedSidebar ? (
            <>
              <div className="flex items-center gap-3 mb-3 px-3 py-2">
                <div className="w-10 h-10 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5 text-gray-700" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {user?.full_name || 'Admin'}
                  </p>
                  <p className="text-xs text-gray-500 truncate">Admin Manager</p>
                </div>
              </div>
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-3 py-2.5 text-gray-700 hover:bg-gray-50 rounded-xl transition-colors mb-2"
              >
                <LogOut className="w-5 h-5" />
                <span className="text-sm font-medium">Log out</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={handleSignOut}
                className="w-full flex items-center justify-center p-3 text-gray-700 hover:bg-gray-50 rounded-xl transition-colors mb-2"
                title="Log out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </>
          )}
          
          {/* Toggle Button */}
          <button
            onClick={() => setExpandedSidebar(!expandedSidebar)}
            className="w-full flex items-center justify-center p-2 text-gray-500 hover:bg-gray-50 rounded-xl transition-colors"
          >
            {expandedSidebar ? (
              <ChevronLeft className="w-5 h-5" />
            ) : (
              <ChevronRight className="w-5 h-5" />
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      <aside
        className={`lg:hidden fixed top-0 left-0 z-50 h-full w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-gray-200">
          <Link to="/admin/dashboard">
            <span className="text-xl font-bold text-gray-900">
              Bali<span className="text-orange-600">Adventours</span>
            </span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href || location.pathname.startsWith(item.href + '/');
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-orange-50 text-orange-700 font-medium'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon className="w-5 h-5" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Profile & Logout */}
        <div className="border-t border-gray-200 p-4">
          <div className="flex items-center gap-3 mb-3 px-3 py-2">
            <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-orange-700" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user?.full_name || 'Admin User'}
              </p>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`lg:transition-all lg:duration-300 ${expandedSidebar ? 'lg:pl-64' : 'lg:pl-20'}`}>
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 lg:px-8 sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
          >
            <Menu className="w-6 h-6 text-gray-600" />
          </button>

          <div className="hidden lg:block">
            <h1 className="text-xl font-semibold text-gray-900">
              {navigation.find(item => location.pathname === item.href || location.pathname.startsWith(item.href + '/'))?.name || 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-2 transition-colors"
            >
              View Site →
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 sm:p-6 lg:p-8 bg-gray-50 min-h-[calc(100vh-4rem)]">{children}</main>
      </div>
    </div>
  );
}