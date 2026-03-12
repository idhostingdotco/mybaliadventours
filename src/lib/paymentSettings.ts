import { supabase } from './supabase';
import type { PaymentSettings } from './supabase';

export async function getPaymentSettings(): Promise<PaymentSettings | null> {
  try {
    const { data, error } = await supabase
      .from('payment_settings')
      .select('*')
      .single();

    if (error) {
      console.error('Error fetching payment settings:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Error fetching payment settings:', error);
    return null;
  }
}

export async function getEnabledPaymentMethods(): Promise<{
  paypal: boolean;
  stripe: boolean;
  bank_transfer: boolean;
  credit_card: boolean;
}> {
  const settings = await getPaymentSettings();
  
  if (!settings) {
    // Default: all enabled if no settings found
    return {
      paypal: true,
      stripe: false,
      bank_transfer: true,
      credit_card: false,
    };
  }

  return {
    paypal: settings.paypal_enabled,
    stripe: settings.stripe_enabled,
    bank_transfer: settings.bank_transfer_enabled,
    credit_card: settings.credit_card_enabled,
  };
}

export async function getPayPalClientId(): Promise<string | null> {
  const settings = await getPaymentSettings();
  return settings?.paypal_client_id || null;
}

export async function getPayPalMode(): Promise<'sandbox' | 'live'> {
  const settings = await getPaymentSettings();
  return settings?.paypal_mode || 'sandbox';
}

export async function getBankTransferDetails() {
  const settings = await getPaymentSettings();
  
  if (!settings) return null;

  return {
    bank_name: settings.bank_name,
    account_name: settings.bank_account_name,
    account_number: settings.bank_account_number,
    swift_code: settings.bank_swift_code,
    branch: settings.bank_branch,
    country: settings.bank_country,
    instructions: settings.bank_instructions,
  };
}
