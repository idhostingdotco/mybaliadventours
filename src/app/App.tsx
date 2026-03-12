import { RouterProvider } from 'react-router';
import { router } from './routes';
import { Toaster } from './components/ui/sonner';
import { CustomerAuthProvider } from '../contexts/CustomerAuthContext';
import { CompareProvider } from '../contexts/CompareContext';
import { SiteSettingsProvider } from '../contexts/SiteSettingsContext';

export default function App() {
  return (
    <SiteSettingsProvider>
      <CompareProvider>
        <CustomerAuthProvider>
          <RouterProvider router={router} />
          <Toaster />
        </CustomerAuthProvider>
      </CompareProvider>
    </SiteSettingsProvider>
  );
}