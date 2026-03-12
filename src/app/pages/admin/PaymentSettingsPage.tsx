import { useEffect, useState } from 'react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { supabase } from '../../../lib/supabase';
import type { PaymentSettings } from '../../../lib/supabase';
import { CreditCard, Building2, Settings, Eye, EyeOff, Save, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function PaymentSettingsPage() {
  const [settings, setSettings] = useState<PaymentSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showPayPalSecret, setShowPayPalSecret] = useState(false);
  const [showStripeSecret, setShowStripeSecret] = useState(false);

  const [formData, setFormData] = useState({
    // PayPal
    paypal_enabled: false,
    paypal_mode: 'sandbox' as 'sandbox' | 'live',
    paypal_client_id: '',
    // Stripe
    stripe_enabled: false,
    stripe_mode: 'test' as 'test' | 'live',
    stripe_publishable_key: '',
    stripe_secret_key: '',
    // Bank Transfer
    bank_transfer_enabled: false,
    bank_name: '',
    bank_account_name: '',
    bank_account_number: '',
    bank_swift_code: '',
    bank_branch: '',
    bank_country: '',
    bank_instructions: '',
    // Credit Card
    credit_card_enabled: false,
    credit_card_processor: 'paypal' as 'paypal' | 'stripe',
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('payment_settings')
        .select('*')
        .single();

      if (error) throw error;

      if (data) {
        setSettings(data);
        setFormData({
          paypal_enabled: data.paypal_enabled,
          paypal_mode: data.paypal_mode,
          paypal_client_id: data.paypal_client_id || '',
          stripe_enabled: data.stripe_enabled,
          stripe_mode: data.stripe_mode,
          stripe_publishable_key: data.stripe_publishable_key || '',
          stripe_secret_key: data.stripe_secret_key || '',
          bank_transfer_enabled: data.bank_transfer_enabled,
          bank_name: data.bank_name || '',
          bank_account_name: data.bank_account_name || '',
          bank_account_number: data.bank_account_number || '',
          bank_swift_code: data.bank_swift_code || '',
          bank_branch: data.bank_branch || '',
          bank_country: data.bank_country || '',
          bank_instructions: data.bank_instructions || '',
          credit_card_enabled: data.credit_card_enabled,
          credit_card_processor: data.credit_card_processor,
        });
      }
    } catch (error) {
      console.error('Error fetching payment settings:', error);
      toast.error('Failed to load payment settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      // Use upsert to handle both insert and update
      const { error } = await supabase
        .from('payment_settings')
        .upsert({
          id: settings?.id || '00000000-0000-0000-0000-000000000001', // Use fixed UUID for single-row table
          ...formData,
        }, {
          onConflict: 'id'
        });

      if (error) throw error;

      toast.success('Payment settings saved successfully!');
      fetchSettings();
    } catch (error) {
      console.error('Error saving payment settings:', error);
      toast.error('Failed to save payment settings');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = (field: keyof typeof formData) => {
    setFormData(prev => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const handleChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const enabledCount = [
    formData.paypal_enabled,
    formData.stripe_enabled,
    formData.bank_transfer_enabled,
    formData.credit_card_enabled,
  ].filter(Boolean).length;

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="w-8 h-8 border-4 border-orange-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Payment Settings</h1>
            <p className="text-sm text-gray-600 mt-1">
              Configure payment gateways and methods for your booking system
            </p>
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm font-medium disabled:opacity-50"
          >
            {saving ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Settings
              </>
            )}
          </button>
        </div>

        {/* Status Banner */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <Settings className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-semibold mb-1">Active Payment Methods: {enabledCount}</p>
              <p className="text-blue-700">
                Customers will only see enabled payment methods during checkout. Make sure to configure API keys before enabling.
              </p>
            </div>
          </div>
        </div>

        {/* PayPal Settings */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="font-bold text-gray-900">PayPal</h2>
                  <p className="text-xs text-gray-600">Accept PayPal payments and credit cards</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.paypal_enabled}
                  onChange={() => handleToggle('paypal_enabled')}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>

          <div className="p-6 space-y-4">
            {/* Mode Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Environment Mode
              </label>
              <div className="flex gap-3">
                <button
                  onClick={() => handleChange('paypal_mode', 'sandbox')}
                  className={`flex-1 px-4 py-3 rounded-lg border-2 transition-all ${
                    formData.paypal_mode === 'sandbox'
                      ? 'border-blue-600 bg-blue-50 text-blue-900'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="font-semibold">Sandbox</div>
                  <div className="text-xs mt-1">For testing</div>
                </button>
                <button
                  onClick={() => handleChange('paypal_mode', 'live')}
                  className={`flex-1 px-4 py-3 rounded-lg border-2 transition-all ${
                    formData.paypal_mode === 'live'
                      ? 'border-blue-600 bg-blue-50 text-blue-900'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="font-semibold">Live</div>
                  <div className="text-xs mt-1">Production</div>
                </button>
              </div>
            </div>

            {/* Client ID */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                PayPal Client ID *
              </label>
              <input
                type="text"
                value={formData.paypal_client_id}
                onChange={(e) => handleChange('paypal_client_id', e.target.value)}
                placeholder="Enter your PayPal Client ID"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-500 mt-1">
                Get your Client ID from PayPal Developer Dashboard
              </p>
            </div>

            {/* Setup Instructions */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm font-semibold text-blue-900 mb-2">Setup Instructions:</p>
              <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                <li>Go to <a href="https://developer.paypal.com/dashboard/" target="_blank" rel="noopener noreferrer" className="underline">PayPal Developer Dashboard</a></li>
                <li>Create a new app or select existing app</li>
                <li>Copy Client ID and Secret from the app credentials</li>
                <li>Use Sandbox credentials for testing, Live for production</li>
              </ol>
            </div>
          </div>
        </div>

        {/* Stripe Settings */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-purple-50 to-purple-100 px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="font-bold text-gray-900">Stripe</h2>
                  <p className="text-xs text-gray-600">Accept credit card payments via Stripe</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.stripe_enabled}
                  onChange={() => handleToggle('stripe_enabled')}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>
          </div>

          <div className="p-6 space-y-4">
            {/* Mode Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Environment Mode
              </label>
              <div className="flex gap-3">
                <button
                  onClick={() => handleChange('stripe_mode', 'test')}
                  className={`flex-1 px-4 py-3 rounded-lg border-2 transition-all ${
                    formData.stripe_mode === 'test'
                      ? 'border-purple-600 bg-purple-50 text-purple-900'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="font-semibold">Test</div>
                  <div className="text-xs mt-1">For testing</div>
                </button>
                <button
                  onClick={() => handleChange('stripe_mode', 'live')}
                  className={`flex-1 px-4 py-3 rounded-lg border-2 transition-all ${
                    formData.stripe_mode === 'live'
                      ? 'border-purple-600 bg-purple-50 text-purple-900'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="font-semibold">Live</div>
                  <div className="text-xs mt-1">Production</div>
                </button>
              </div>
            </div>

            {/* Publishable Key */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Stripe Publishable Key *
              </label>
              <input
                type="text"
                value={formData.stripe_publishable_key}
                onChange={(e) => handleChange('stripe_publishable_key', e.target.value)}
                placeholder="pk_test_..."
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            {/* Secret Key */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Stripe Secret Key *
              </label>
              <div className="relative">
                <input
                  type={showStripeSecret ? 'text' : 'password'}
                  value={formData.stripe_secret_key}
                  onChange={(e) => handleChange('stripe_secret_key', e.target.value)}
                  placeholder="sk_test_..."
                  className="w-full px-4 py-2.5 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowStripeSecret(!showStripeSecret)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showStripeSecret ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Setup Instructions */}
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <p className="text-sm font-semibold text-purple-900 mb-2">Setup Instructions:</p>
              <ol className="text-sm text-purple-800 space-y-1 list-decimal list-inside">
                <li>Go to <a href="https://dashboard.stripe.com/apikeys" target="_blank" rel="noopener noreferrer" className="underline">Stripe API Keys</a></li>
                <li>Copy your Publishable key and Secret key</li>
                <li>Use Test keys for testing, Live keys for production</li>
              </ol>
            </div>
          </div>
        </div>

        {/* Bank Transfer Settings */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-green-50 to-green-100 px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="font-bold text-gray-900">Bank Transfer</h2>
                  <p className="text-xs text-gray-600">Manual bank transfer (requires verification)</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.bank_transfer_enabled}
                  onChange={() => handleToggle('bank_transfer_enabled')}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
              </label>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Bank Name */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Bank Name *
                </label>
                <input
                  type="text"
                  value={formData.bank_name}
                  onChange={(e) => handleChange('bank_name', e.target.value)}
                  placeholder="e.g., Bank Central Asia"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              {/* Account Name */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Account Name *
                </label>
                <input
                  type="text"
                  value={formData.bank_account_name}
                  onChange={(e) => handleChange('bank_account_name', e.target.value)}
                  placeholder="e.g., Bali Adventours Ltd"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              {/* Account Number */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Account Number *
                </label>
                <input
                  type="text"
                  value={formData.bank_account_number}
                  onChange={(e) => handleChange('bank_account_number', e.target.value)}
                  placeholder="e.g., 1234567890"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              {/* SWIFT Code */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  SWIFT/BIC Code
                </label>
                <input
                  type="text"
                  value={formData.bank_swift_code}
                  onChange={(e) => handleChange('bank_swift_code', e.target.value)}
                  placeholder="e.g., CENAIDJA"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              {/* Branch */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Branch/Location
                </label>
                <input
                  type="text"
                  value={formData.bank_branch}
                  onChange={(e) => handleChange('bank_branch', e.target.value)}
                  placeholder="e.g., Denpasar Branch"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              {/* Country */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Country
                </label>
                <input
                  type="text"
                  value={formData.bank_country}
                  onChange={(e) => handleChange('bank_country', e.target.value)}
                  placeholder="e.g., Indonesia"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Special Instructions */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Payment Instructions
              </label>
              <textarea
                value={formData.bank_instructions}
                onChange={(e) => handleChange('bank_instructions', e.target.value)}
                placeholder="Additional instructions for customers making bank transfers..."
                rows={4}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
              />
              <p className="text-xs text-gray-500 mt-1">
                These instructions will be shown to customers after booking
              </p>
            </div>

            {/* Note */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-yellow-800">
                  <p className="font-semibold mb-1">Manual Verification Required</p>
                  <p>Bank transfer bookings will require admin verification before confirmation. Customers should email payment proof to your support email.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Credit Card Settings */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-r from-orange-50 to-orange-100 px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-600 rounded-xl flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="font-bold text-gray-900">Credit Card (Direct)</h2>
                  <p className="text-xs text-gray-600">Process credit cards via PayPal or Stripe</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.credit_card_enabled}
                  onChange={() => handleToggle('credit_card_enabled')}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-600"></div>
              </label>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Payment Processor
              </label>
              <div className="flex gap-3">
                <button
                  onClick={() => handleChange('credit_card_processor', 'paypal')}
                  className={`flex-1 px-4 py-3 rounded-lg border-2 transition-all ${
                    formData.credit_card_processor === 'paypal'
                      ? 'border-orange-600 bg-orange-50 text-orange-900'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="font-semibold">PayPal</div>
                  <div className="text-xs mt-1">Process via PayPal</div>
                </button>
                <button
                  onClick={() => handleChange('credit_card_processor', 'stripe')}
                  className={`flex-1 px-4 py-3 rounded-lg border-2 transition-all ${
                    formData.credit_card_processor === 'stripe'
                      ? 'border-orange-600 bg-orange-50 text-orange-900'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="font-semibold">Stripe</div>
                  <div className="text-xs mt-1">Process via Stripe</div>
                </button>
              </div>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <CheckCircle className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-gray-700">
                  <p className="font-semibold mb-1">Secure Payment Processing</p>
                  <p>Credit card data is processed securely by {formData.credit_card_processor === 'paypal' ? 'PayPal' : 'Stripe'}. No sensitive card information is stored on your server.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Save Button (Bottom) */}
        <div className="flex items-center justify-end gap-3 pt-4">
          <button
            onClick={fetchSettings}
            className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
          >
            Reset Changes
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm font-medium disabled:opacity-50"
          >
            {saving ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save All Settings
              </>
            )}
          </button>
        </div>
      </div>
    </AdminLayout>
  );
}