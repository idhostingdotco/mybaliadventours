import { Navigate, useLocation } from 'react-router';
import { useCustomerAuth } from '../../../contexts/CustomerAuthContext';

interface ProtectedCustomerRouteProps {
  children: React.ReactNode;
}

export function ProtectedCustomerRoute({ children }: ProtectedCustomerRouteProps) {
  const { isAuthenticated, loading } = useCustomerAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to login page, but save the location they were trying to access
    return <Navigate to="/customer/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
