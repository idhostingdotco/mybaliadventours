import { Link } from 'react-router';
import { Home, ArrowLeft, Search } from 'lucide-react';
import { Button } from '../components/ui/button';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center px-4">
      <div className="max-w-2xl w-full text-center">
        {/* 404 Graphic */}
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-orange-600/20">404</h1>
          <div className="relative -mt-16">
            <div className="text-6xl">🏝️</div>
          </div>
        </div>

        {/* Error Message */}
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Oops! Page Not Found
        </h2>
        <p className="text-lg text-gray-600 mb-8 max-w-md mx-auto">
          The page you're looking for seems to have wandered off on an adventure. 
          Let's get you back on track!
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Button
            asChild
            size="lg"
            className="bg-orange-600 hover:bg-orange-700 text-white"
          >
            <Link to="/">
              <Home className="w-5 h-5 mr-2" />
              Go Home
            </Link>
          </Button>

          <Button
            asChild
            variant="outline"
            size="lg"
          >
            <Link to="/tours">
              <Search className="w-5 h-5 mr-2" />
              Browse Tours
            </Link>
          </Button>

          <Button
            asChild
            variant="ghost"
            size="lg"
          >
            <Link to="#" onClick={() => window.history.back()}>
              <ArrowLeft className="w-5 h-5 mr-2" />
              Go Back
            </Link>
          </Button>
        </div>

        {/* Helpful Links */}
        <div className="mt-16 pt-8 border-t border-gray-200">
          <p className="text-sm text-gray-500 mb-4">Popular Pages:</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link 
              to="/tours" 
              className="text-orange-600 hover:text-orange-700 hover:underline text-sm"
            >
              All Tours
            </Link>
            <Link 
              to="/blog" 
              className="text-orange-600 hover:text-orange-700 hover:underline text-sm"
            >
              Blog
            </Link>
            <Link 
              to="/about" 
              className="text-orange-600 hover:text-orange-700 hover:underline text-sm"
            >
              About Us
            </Link>
            <Link 
              to="/contact" 
              className="text-orange-600 hover:text-orange-700 hover:underline text-sm"
            >
              Contact
            </Link>
          </div>
        </div>

        {/* Error Code */}
        <div className="mt-8">
          <p className="text-xs text-gray-400">
            Error Code: 404 - Page Not Found
          </p>
        </div>
      </div>
    </div>
  );
}
