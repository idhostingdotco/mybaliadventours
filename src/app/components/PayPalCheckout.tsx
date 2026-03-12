import { useEffect, useRef } from 'react';
import { supabase } from '../../lib/supabase';

declare global {
  interface Window {
    paypal?: any;
  }
}

interface PayPalCheckoutProps {
  amount: number;
  description: string;
  onSuccess: (transactionId: string) => Promise<void>;
  onError: (error: any) => void;
  disabled?: boolean;
}

export function PayPalCheckout({ amount, description, onSuccess, onError, disabled }: PayPalCheckoutProps) {
  const paypalContainerRef = useRef<HTMLDivElement>(null);
  const buttonRenderedRef = useRef(false);
  const scriptLoadedRef = useRef(false);

  useEffect(() => {
    // Prevent multiple initializations
    if (buttonRenderedRef.current) {
      return;
    }

    let mounted = true;

    const initPayPal = async () => {
      try {
        // 1. Get PayPal Client ID from database
        const { data: settings } = await supabase
          .from('payment_settings')
          .select('paypal_client_id, paypal_mode')
          .single();

        if (!settings?.paypal_client_id) {
          console.error('PayPal Client ID not found');
          onError(new Error('PayPal is not configured'));
          return;
        }

        const clientId = settings.paypal_client_id;

        // 2. Load PayPal SDK if not already loaded
        if (!window.paypal && !scriptLoadedRef.current) {
          scriptLoadedRef.current = true;

          // Remove any existing PayPal scripts
          document.querySelectorAll('script[src*="paypal.com/sdk"]').forEach(s => s.remove());

          const script = document.createElement('script');
          script.src = `https://www.paypal.com/sdk/js?client-id=${clientId}&currency=USD`;
          script.async = true;
          
          script.onload = () => {
            if (mounted) {
              renderPayPalButton();
            }
          };

          script.onerror = () => {
            if (mounted) {
              console.error('Failed to load PayPal SDK');
              onError(new Error('Failed to load PayPal'));
            }
          };

          document.body.appendChild(script);
        } else if (window.paypal) {
          // PayPal SDK already loaded
          renderPayPalButton();
        }
      } catch (error) {
        console.error('Error initializing PayPal:', error);
        if (mounted) {
          onError(error);
        }
      }
    };

    const renderPayPalButton = () => {
      if (!paypalContainerRef.current || !window.paypal || buttonRenderedRef.current) {
        return;
      }

      // Mark as rendered to prevent duplicates
      buttonRenderedRef.current = true;

      // Clear container
      paypalContainerRef.current.innerHTML = '';

      try {
        window.paypal.Buttons({
          style: {
            layout: 'vertical',
            color: 'gold',
            shape: 'rect',
            label: 'paypal',
            height: 45,
          },

          // Create order
          createOrder: (data: any, actions: any) => {
            return actions.order.create({
              purchase_units: [{
                description: description,
                amount: {
                  currency_code: 'USD',
                  value: amount.toFixed(2),
                },
              }],
              application_context: {
                shipping_preference: 'NO_SHIPPING',
              },
            });
          },

          // Capture payment
          onApprove: async (data: any, actions: any) => {
            try {
              const order = await actions.order.capture();
              const transactionId = order.purchase_units[0].payments.captures[0].id;
              
              // Call success handler
              await onSuccess(transactionId);
            } catch (error) {
              console.error('Error capturing payment:', error);
              onError(error);
            }
          },

          // Handle errors
          onError: (err: any) => {
            console.error('PayPal error:', err);
            onError(err);
          },

          // User cancelled
          onCancel: () => {
            console.log('Payment cancelled by user');
          },
        }).render(paypalContainerRef.current);
      } catch (error) {
        console.error('Error rendering PayPal button:', error);
        buttonRenderedRef.current = false;
        onError(error);
      }
    };

    // Initialize PayPal
    initPayPal();

    // Cleanup
    return () => {
      mounted = false;
    };
  }, []); // Empty deps - only run once on mount

  return (
    <div className={disabled ? 'opacity-50 pointer-events-none' : ''}>
      <div ref={paypalContainerRef} id="paypal-button-container"></div>
    </div>
  );
}
