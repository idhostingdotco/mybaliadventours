import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const BREVO_API_KEY = Deno.env.get('BREVO_API_KEY');
const FROM_EMAIL = Deno.env.get('FROM_EMAIL') || 'noreply@yourdomain.com';
const FROM_NAME = Deno.env.get('FROM_NAME') || 'Bali Adventours';
const KV_REST_API_URL = Deno.env.get('KV_REST_API_URL');
const KV_REST_API_TOKEN = Deno.env.get('KV_REST_API_TOKEN');

// Email settings interface
interface EmailSettings {
  emailLogoUrl: string;
  emailCompanyName: string;
  emailFromName: string;
  emailFromAddress: string;
  emailReplyTo: string;
  emailBrandColor: string;
  emailPhone: string;
  emailWhatsapp: string;
  emailWebsite: string;
  bookingConfirmationSubject: string;
  bookingConfirmationHeader: string;
  bookingConfirmationFooter: string;
  statusUpdateSubject: string;
  statusUpdateHeader: string;
  tripReminderSubject: string;
  tripReminderHeader: string;
  reviewRequestSubject: string;
  reviewRequestHeader: string;
  emailFooterText: string;
  emailFooterDisclaimer: string;
}

// Default email settings (fallback)
const DEFAULT_EMAIL_SETTINGS: EmailSettings = {
  emailLogoUrl: '',
  emailCompanyName: 'Bali Adventours',
  emailFromName: 'Bali Adventours',
  emailFromAddress: 'info@baliadventours.com',
  emailReplyTo: 'info@baliadventours.com',
  emailBrandColor: '#ea580c',
  emailPhone: '+62 123 456 789',
  emailWhatsapp: '62123456789',
  emailWebsite: 'https://baliadventours.vercel.app',
  bookingConfirmationSubject: 'Booking Confirmation - {tourTitle}',
  bookingConfirmationHeader: 'Thank you for booking with us! Your adventure awaits.',
  bookingConfirmationFooter: 'We look forward to welcoming you on this amazing experience!',
  statusUpdateSubject: 'Booking Status Update - {tourTitle}',
  statusUpdateHeader: 'Your booking status has been updated.',
  tripReminderSubject: 'Trip Reminder - {tourTitle} Tomorrow!',
  tripReminderHeader: 'Your adventure is coming up soon! Here are the important details.',
  reviewRequestSubject: 'How was your experience?',
  reviewRequestHeader: 'We hope you had a wonderful time! We would love to hear about your experience.',
  emailFooterText: 'Thank you for choosing Bali Adventours for your Bali adventure!',
  emailFooterDisclaimer: 'This email was sent because you have a booking with us. If you believe this was sent in error, please contact us.',
};

// Fetch email settings from KV store
async function fetchEmailSettings(): Promise<EmailSettings> {
  if (!KV_REST_API_URL || !KV_REST_API_TOKEN) {
    console.log('⚠️ KV store not configured, using default email settings');
    return DEFAULT_EMAIL_SETTINGS;
  }

  try {
    const response = await fetch(`${KV_REST_API_URL}/get/site-settings`, {
      headers: {
        'Authorization': `Bearer ${KV_REST_API_TOKEN}`,
      },
    });

    if (!response.ok) {
      console.log('⚠️ Failed to fetch settings from KV, using defaults');
      return DEFAULT_EMAIL_SETTINGS;
    }

    const data = await response.json();
    if (data?.result && data.result !== null) {
      const settings = JSON.parse(data.result);
      // Merge with defaults to ensure all fields exist
      return { ...DEFAULT_EMAIL_SETTINGS, ...settings.emailSettings };
    }
    
    return DEFAULT_EMAIL_SETTINGS;
  } catch (error) {
    console.error('Error fetching email settings:', error);
    return DEFAULT_EMAIL_SETTINGS;
  }
}

interface BookingEmailData {
  to: string;
  bookingId: string;
  guestName: string;
  tourTitle: string;
  tourLocation: string;
  bookingDate: string;
  timeSlot?: string;
  adults: number;
  children: number;
  packageName: string;
  totalPrice: number;
  paymentMethod: string;
  paymentStatus: string;
  specialRequests?: string;
}

interface AdminEmailData {
  bookingId: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  tourTitle: string;
  bookingDate: string;
  timeSlot?: string;
  adults: number;
  children: number;
  totalPrice: number;
  paymentMethod: string;
  paymentStatus: string;
}

interface StatusChangeEmailData {
  to: string;
  guestName: string;
  bookingId: string;
  tourTitle: string;
  bookingDate: string;
  timeSlot?: string;
  adults: number;
  children: number;
  totalPrice: number;
  oldStatus: string;
  newStatus: string;
  cancellationReason?: string;
}

interface TripReminderEmailData {
  to: string;
  guestName: string;
  bookingId: string;
  tourTitle: string;
  tourLocation: string;
  bookingDate: string;
  timeSlot?: string;
  adults: number;
  children: number;
  packageName: string;
  totalPrice: number;
  specialRequests?: string;
}

interface ReviewReminderEmailData {
  to: string;
  guestName: string;
  bookingId: string;
  tourTitle: string;
  tourLocation: string;
  bookingDate: string;
  timeSlot?: string;
  adults: number;
  children: number;
  totalPrice: number;
  siteUrl: string;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Customer booking confirmation email template
function generateCustomerEmailHTML(data: BookingEmailData, settings: EmailSettings): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Booking Confirmation</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Arial', sans-serif; background-color: #f3f4f6;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #ea580c 0%, #fb923c 100%); padding: 40px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">🎉 Booking Confirmed!</h1>
              <p style="margin: 10px 0 0 0; color: #fff7ed; font-size: 16px;">Your adventure awaits</p>
            </td>
          </tr>

          <!-- Booking ID Badge -->
          <tr>
            <td style="padding: 30px 30px 0 30px; text-align: center;">
              <div style="background-color: #fff7ed; border: 2px solid #fb923c; border-radius: 8px; padding: 15px; display: inline-block;">
                <p style="margin: 0; color: #9a3412; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Booking ID</p>
                <p style="margin: 5px 0 0 0; color: #ea580c; font-size: 20px; font-weight: bold;">${data.bookingId}</p>
              </div>
            </td>
          </tr>

          <!-- Greeting -->
          <tr>
            <td style="padding: 30px 30px 20px 30px;">
              <h2 style="margin: 0; color: #1f2937; font-size: 22px;">Hello ${data.guestName}! 👋</h2>
              <p style="margin: 15px 0 0 0; color: #4b5563; font-size: 16px; line-height: 1.6;">
                ${settings.bookingConfirmationHeader}
              </p>
            </td>
          </tr>

          <!-- Tour Details Card -->
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; border-radius: 8px; overflow: hidden;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="margin: 0 0 15px 0; color: #ea580c; font-size: 20px;">📍 ${data.tourTitle}</h3>
                    
                    <table width="100%" cellpadding="8" cellspacing="0">
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; width: 140px;">Location:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${data.tourLocation}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Date:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${new Date(data.bookingDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</td>
                      </tr>
                      ${data.timeSlot ? `
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Time:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${data.timeSlot}</td>
                      </tr>
                      ` : ''}
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Guests:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${data.adults} Adult${data.adults > 1 ? 's' : ''}${data.children > 0 ? `, ${data.children} Child${data.children > 1 ? 'ren' : ''}` : ''}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Package:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600; text-transform: capitalize;">${data.packageName}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Payment Details -->
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #ecfdf5; border-radius: 8px; overflow: hidden;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="margin: 0 0 15px 0; color: #059669; font-size: 18px;">💳 Payment Information</h3>
                    
                    <table width="100%" cellpadding="8" cellspacing="0">
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; width: 140px;">Payment Method:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600; text-transform: capitalize;">${data.paymentMethod.replace('_', ' ')}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Status:</td>
                        <td>
                          <span style="background-color: ${data.paymentStatus === 'paid' ? '#10b981' : '#f59e0b'}; color: white; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: bold; text-transform: uppercase;">
                            ${data.paymentStatus}
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; border-top: 2px solid #d1fae5; padding-top: 12px;">Total Amount:</td>
                        <td style="color: #059669; font-size: 20px; font-weight: bold; border-top: 2px solid #d1fae5; padding-top: 12px;">$${data.totalPrice.toFixed(2)}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          ${data.specialRequests ? `
          <!-- Special Requests -->
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fef3c7; border-radius: 8px; overflow: hidden;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="margin: 0 0 10px 0; color: #d97706; font-size: 16px;">📝 Your Special Requests</h3>
                    <p style="margin: 0; color: #92400e; font-size: 14px; line-height: 1.6;">${data.specialRequests}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          ` : ''}

          ${data.paymentStatus === 'pending' ? `
          <!-- Pending Payment Notice -->
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fef9c3; border-left: 4px solid #f59e0b; border-radius: 8px;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="margin: 0 0 10px 0; color: #d97706; font-size: 16px;">⚠️ Payment Pending</h3>
                    <p style="margin: 0; color: #92400e; font-size: 14px; line-height: 1.6;">
                      Your booking is confirmed but payment verification is pending. Please complete the payment using the ${data.paymentMethod.replace('_', ' ')} method. Your booking will be fully confirmed once payment is verified.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          ` : ''}

          <!-- Important Information -->
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #dbeafe; border-radius: 8px;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="margin: 0 0 15px 0; color: #1e40af; font-size: 16px;">ℹ️ Important Information</h3>
                    <ul style="margin: 0; padding-left: 20px; color: #1e3a8a; font-size: 14px; line-height: 1.8;">
                      <li>Please arrive <strong>15 minutes before</strong> the scheduled time</li>
                      <li>Bring comfortable walking shoes and sun protection</li>
                      <li>Cancellations must be made <strong>24 hours in advance</strong> for a full refund</li>
                      <li>Keep this email for your records</li>
                    </ul>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Contact Support -->
          <tr>
            <td style="padding: 0 30px 40px 30px; text-align: center;">
              <p style="margin: 0 0 15px 0; color: #6b7280; font-size: 14px;">Need to make changes or have questions?</p>
              <a href="mailto:info@baliadventours.com" style="display: inline-block; background-color: #ea580c; color: #ffffff; text-decoration: none; padding: 12px 30px; border-radius: 6px; font-weight: bold; font-size: 14px;">Contact Support</a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 10px 0; color: #1f2937; font-size: 16px; font-weight: bold;">Bali Adventours</p>
              <p style="margin: 0 0 5px 0; color: #6b7280; font-size: 13px;">Your Adventure Partner in Paradise</p>
              <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                📧 info@baliadventours.com | 📱 +62 XXX XXX XXXX
              </p>
              <p style="margin: 15px 0 0 0; color: #9ca3af; font-size: 11px;">
                © 2024 Bali Adventours. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}

// Admin notification email template
function generateAdminEmailHTML(data: AdminEmailData, settings: EmailSettings): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Booking Alert</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Arial', sans-serif; background-color: #f3f4f6;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #7c3aed 0%, #a78bfa 100%); padding: 40px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">🔔 New Booking Alert</h1>
              <p style="margin: 10px 0 0 0; color: #ede9fe; font-size: 16px;">Action may be required</p>
            </td>
          </tr>

          <!-- Booking ID Badge -->
          <tr>
            <td style="padding: 30px 30px 0 30px; text-align: center;">
              <div style="background-color: #f5f3ff; border: 2px solid #a78bfa; border-radius: 8px; padding: 15px; display: inline-block;">
                <p style="margin: 0; color: #5b21b6; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Booking ID</p>
                <p style="margin: 5px 0 0 0; color: #7c3aed; font-size: 20px; font-weight: bold;">${data.bookingId}</p>
              </div>
            </td>
          </tr>

          <!-- Alert Message -->
          <tr>
            <td style="padding: 30px 30px 20px 30px;">
              <p style="margin: 0; color: #4b5563; font-size: 16px; line-height: 1.6; text-align: center;">
                A new booking has been received and requires your attention.
              </p>
            </td>
          </tr>

          <!-- Customer Information -->
          <tr>
            <td style="padding: 0 30px 20px 30px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; border-radius: 8px; overflow: hidden;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="margin: 0 0 15px 0; color: #7c3aed; font-size: 18px;">👤 Customer Information</h3>
                    
                    <table width="100%" cellpadding="8" cellspacing="0">
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; width: 140px;">Name:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${data.guestName}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Email:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">
                          <a href="mailto:${data.guestEmail}" style="color: #7c3aed; text-decoration: none;">${data.guestEmail}</a>
                        </td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Phone:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${data.guestPhone}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Booking Details -->
          <tr>
            <td style="padding: 0 30px 20px 30px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fef3c7; border-radius: 8px; overflow: hidden;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="margin: 0 0 15px 0; color: #d97706; font-size: 18px;">📅 Booking Details</h3>
                    
                    <table width="100%" cellpadding="8" cellspacing="0">
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; width: 140px;">Tour:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${data.tourTitle}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Date:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${new Date(data.bookingDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</td>
                      </tr>
                      ${data.timeSlot ? `
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Time:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${data.timeSlot}</td>
                      </tr>
                      ` : ''}
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Guests:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${data.adults} Adult${data.adults > 1 ? 's' : ''}${data.children > 0 ? `, ${data.children} Child${data.children > 1 ? 'ren' : ''}` : ''}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; border-top: 2px solid #fde68a; padding-top: 12px;">Total:</td>
                        <td style="color: #d97706; font-size: 18px; font-weight: bold; border-top: 2px solid #fde68a; padding-top: 12px;">$${data.totalPrice.toFixed(2)}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Payment Status -->
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: ${data.paymentStatus === 'paid' ? '#d1fae5' : '#fef3c7'}; border-radius: 8px;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="margin: 0 0 10px 0; color: ${data.paymentStatus === 'paid' ? '#059669' : '#d97706'}; font-size: 16px;">💳 Payment Status</h3>
                    <p style="margin: 0; color: ${data.paymentStatus === 'paid' ? '#047857' : '#92400e'}; font-size: 14px;">
                      <strong>Method:</strong> ${data.paymentMethod.replace('_', ' ').toUpperCase()}<br>
                      <strong>Status:</strong> <span style="background-color: ${data.paymentStatus === 'paid' ? '#10b981' : '#f59e0b'}; color: white; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: bold;">${data.paymentStatus.toUpperCase()}</span>
                    </p>
                    ${data.paymentStatus === 'pending' ? `
                    <p style="margin: 15px 0 0 0; padding: 15px; background-color: #fef3c7; border-left: 4px solid #f59e0b; color: #92400e; font-size: 13px; border-radius: 4px;">
                      ⚠️ <strong>Action Required:</strong> This booking requires payment verification. Please check the admin dashboard.
                    </p>
                    ` : ''}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Admin Action Button -->
          <tr>
            <td style="padding: 0 30px 40px 30px; text-align: center;">
              <a href="${Deno.env.get('SITE_URL') || 'https://yourdomain.com'}/admin/bookings" style="display: inline-block; background-color: #7c3aed; color: #ffffff; text-decoration: none; padding: 14px 40px; border-radius: 6px; font-weight: bold; font-size: 16px;">
                View in Admin Dashboard →
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0; color: #6b7280; font-size: 13px;">
                This is an automated notification from your Bali Adventours booking system
              </p>
              <p style="margin: 10px 0 0 0; color: #9ca3af; font-size: 11px;">
                © 2024 Bali Adventours Admin System
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}

// Status change email template
function generateStatusChangeEmailHTML(data: StatusChangeEmailData, settings: EmailSettings): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Booking Status Update</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Arial', sans-serif; background-color: #f3f4f6;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #7c3aed 0%, #a78bfa 100%); padding: 40px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">🔔 Booking Status Update</h1>
              <p style="margin: 10px 0 0 0; color: #ede9fe; font-size: 16px;">Your booking status has changed</p>
            </td>
          </tr>

          <!-- Booking ID Badge -->
          <tr>
            <td style="padding: 30px 30px 0 30px; text-align: center;">
              <div style="background-color: #f5f3ff; border: 2px solid #a78bfa; border-radius: 8px; padding: 15px; display: inline-block;">
                <p style="margin: 0; color: #5b21b6; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Booking ID</p>
                <p style="margin: 5px 0 0 0; color: #7c3aed; font-size: 20px; font-weight: bold;">${data.bookingId}</p>
              </div>
            </td>
          </tr>

          <!-- Alert Message -->
          <tr>
            <td style="padding: 30px 30px 20px 30px;">
              <p style="margin: 0; color: #4b5563; font-size: 16px; line-height: 1.6; text-align: center;">
                Your booking status has been updated.
              </p>
            </td>
          </tr>

          <!-- Customer Information -->
          <tr>
            <td style="padding: 0 30px 20px 30px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; border-radius: 8px; overflow: hidden;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="margin: 0 0 15px 0; color: #7c3aed; font-size: 18px;">👤 Customer Information</h3>
                    
                    <table width="100%" cellpadding="8" cellspacing="0">
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; width: 140px;">Name:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${data.guestName}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Email:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">
                          <a href="mailto:${data.guestEmail}" style="color: #7c3aed; text-decoration: none;">${data.guestEmail}</a>
                        </td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Phone:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${data.guestPhone}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Booking Details -->
          <tr>
            <td style="padding: 0 30px 20px 30px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fef3c7; border-radius: 8px; overflow: hidden;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="margin: 0 0 15px 0; color: #d97706; font-size: 18px;">📅 Booking Details</h3>
                    
                    <table width="100%" cellpadding="8" cellspacing="0">
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; width: 140px;">Tour:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${data.tourTitle}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Date:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${new Date(data.bookingDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</td>
                      </tr>
                      ${data.timeSlot ? `
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Time:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${data.timeSlot}</td>
                      </tr>
                      ` : ''}
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Guests:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${data.adults} Adult${data.adults > 1 ? 's' : ''}${data.children > 0 ? `, ${data.children} Child${data.children > 1 ? 'ren' : ''}` : ''}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; border-top: 2px solid #fde68a; padding-top: 12px;">Total:</td>
                        <td style="color: #d97706; font-size: 18px; font-weight: bold; border-top: 2px solid #fde68a; padding-top: 12px;">$${data.totalPrice.toFixed(2)}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Status Change Details -->
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: ${data.newStatus === 'cancelled' ? '#fef3c7' : '#d1fae5'}; border-radius: 8px;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="margin: 0 0 10px 0; color: ${data.newStatus === 'cancelled' ? '#d97706' : '#059669'}; font-size: 16px;">💳 Status Change Details</h3>
                    <p style="margin: 0; color: ${data.newStatus === 'cancelled' ? '#92400e' : '#047857'}; font-size: 14px;">
                      <strong>Old Status:</strong> ${data.oldStatus.toUpperCase()}<br>
                      <strong>New Status:</strong> <span style="background-color: ${data.newStatus === 'cancelled' ? '#f59e0b' : '#10b981'}; color: white; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: bold;">${data.newStatus.toUpperCase()}</span>
                    </p>
                    ${data.newStatus === 'cancelled' ? `
                    <p style="margin: 15px 0 0 0; padding: 15px; background-color: #fef3c7; border-left: 4px solid #f59e0b; color: #92400e; font-size: 13px; border-radius: 4px;">
                      ⚠️ <strong>Reason:</strong> ${data.cancellationReason || 'No reason provided'}
                    </p>
                    ` : ''}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Admin Action Button -->
          <tr>
            <td style="padding: 0 30px 40px 30px; text-align: center;">
              <a href="${Deno.env.get('SITE_URL') || 'https://yourdomain.com'}/admin/bookings" style="display: inline-block; background-color: #7c3aed; color: #ffffff; text-decoration: none; padding: 14px 40px; border-radius: 6px; font-weight: bold; font-size: 16px;">
                View in Admin Dashboard →
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0; color: #6b7280; font-size: 13px;">
                This is an automated notification from your Bali Adventours booking system
              </p>
              <p style="margin: 10px 0 0 0; color: #9ca3af; font-size: 11px;">
                © 2024 Bali Adventours Admin System
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}

// Trip reminder email template
function generateTripReminderEmailHTML(data: TripReminderEmailData, settings: EmailSettings): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Trip Reminder</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Arial', sans-serif; background-color: #f3f4f6;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #7c3aed 0%, #a78bfa 100%); padding: 40px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">🔔 Trip Reminder</h1>
              <p style="margin: 10px 0 0 0; color: #ede9fe; font-size: 16px;">Your trip is coming up soon</p>
            </td>
          </tr>

          <!-- Booking ID Badge -->
          <tr>
            <td style="padding: 30px 30px 0 30px; text-align: center;">
              <div style="background-color: #f5f3ff; border: 2px solid #a78bfa; border-radius: 8px; padding: 15px; display: inline-block;">
                <p style="margin: 0; color: #5b21b6; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Booking ID</p>
                <p style="margin: 5px 0 0 0; color: #7c3aed; font-size: 20px; font-weight: bold;">${data.bookingId}</p>
              </div>
            </td>
          </tr>

          <!-- Alert Message -->
          <tr>
            <td style="padding: 30px 30px 20px 30px;">
              <p style="margin: 0; color: #4b5563; font-size: 16px; line-height: 1.6; text-align: center;">
                ${settings.tripReminderHeader}
              </p>
            </td>
          </tr>

          <!-- Customer Information -->
          <tr>
            <td style="padding: 0 30px 20px 30px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; border-radius: 8px; overflow: hidden;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="margin: 0 0 15px 0; color: #7c3aed; font-size: 18px;">👤 Customer Information</h3>
                    
                    <table width="100%" cellpadding="8" cellspacing="0">
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; width: 140px;">Name:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${data.guestName}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Email:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">
                          <a href="mailto:${data.guestEmail}" style="color: #7c3aed; text-decoration: none;">${data.guestEmail}</a>
                        </td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Phone:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${data.guestPhone}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Booking Details -->
          <tr>
            <td style="padding: 0 30px 20px 30px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fef3c7; border-radius: 8px; overflow: hidden;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="margin: 0 0 15px 0; color: #d97706; font-size: 18px;">📅 Booking Details</h3>
                    
                    <table width="100%" cellpadding="8" cellspacing="0">
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; width: 140px;">Tour:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${data.tourTitle}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Date:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${new Date(data.bookingDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</td>
                      </tr>
                      ${data.timeSlot ? `
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Time:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${data.timeSlot}</td>
                      </tr>
                      ` : ''}
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Guests:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${data.adults} Adult${data.adults > 1 ? 's' : ''}${data.children > 0 ? `, ${data.children} Child${data.children > 1 ? 'ren' : ''}` : ''}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; border-top: 2px solid #fde68a; padding-top: 12px;">Total:</td>
                        <td style="color: #d97706; font-size: 18px; font-weight: bold; border-top: 2px solid #fde68a; padding-top: 12px;">$${data.totalPrice.toFixed(2)}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Important Information -->
          <tr>
            <td style="padding: 0 30px 30px 30px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #dbeafe; border-radius: 8px;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="margin: 0 0 15px 0; color: #1e40af; font-size: 16px;">ℹ️ Important Information</h3>
                    <ul style="margin: 0; padding-left: 20px; color: #1e3a8a; font-size: 14px; line-height: 1.8;">
                      <li>Please arrive <strong>15 minutes before</strong> the scheduled time</li>
                      <li>Bring comfortable walking shoes and sun protection</li>
                      <li>Cancellations must be made <strong>24 hours in advance</strong> for a full refund</li>
                      <li>Keep this email for your records</li>
                    </ul>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Contact Support -->
          <tr>
            <td style="padding: 0 30px 40px 30px; text-align: center;">
              <p style="margin: 0 0 15px 0; color: #6b7280; font-size: 14px;">Need to make changes or have questions?</p>
              <a href="mailto:info@baliadventours.com" style="display: inline-block; background-color: #ea580c; color: #ffffff; text-decoration: none; padding: 12px 30px; border-radius: 6px; font-weight: bold; font-size: 14px;">Contact Support</a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 10px 0; color: #1f2937; font-size: 16px; font-weight: bold;">Bali Adventours</p>
              <p style="margin: 0 0 5px 0; color: #6b7280; font-size: 13px;">Your Adventure Partner in Paradise</p>
              <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                📧 info@baliadventours.com | 📱 +62 XXX XXX XXXX
              </p>
              <p style="margin: 15px 0 0 0; color: #9ca3af; font-size: 11px;">
                © 2024 Bali Adventours. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}

// Review reminder email template
function generateReviewReminderEmailHTML(data: ReviewReminderEmailData, settings: EmailSettings): string {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Review Reminder</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Arial', sans-serif; background-color: #f3f4f6;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #7c3aed 0%, #a78bfa 100%); padding: 40px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">🔔 Review Reminder</h1>
              <p style="margin: 10px 0 0 0; color: #ede9fe; font-size: 16px;">We'd love to hear your feedback</p>
            </td>
          </tr>

          <!-- Booking ID Badge -->
          <tr>
            <td style="padding: 30px 30px 0 30px; text-align: center;">
              <div style="background-color: #f5f3ff; border: 2px solid #a78bfa; border-radius: 8px; padding: 15px; display: inline-block;">
                <p style="margin: 0; color: #5b21b6; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Booking ID</p>
                <p style="margin: 5px 0 0 0; color: #7c3aed; font-size: 20px; font-weight: bold;">${data.bookingId}</p>
              </div>
            </td>
          </tr>

          <!-- Alert Message -->
          <tr>
            <td style="padding: 30px 30px 20px 30px;">
              <p style="margin: 0; color: #4b5563; font-size: 16px; line-height: 1.6; text-align: center;">
                ${settings.reviewRequestHeader}
              </p>
            </td>
          </tr>

          <!-- Customer Information -->
          <tr>
            <td style="padding: 0 30px 20px 30px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; border-radius: 8px; overflow: hidden;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="margin: 0 0 15px 0; color: #7c3aed; font-size: 18px;">👤 Customer Information</h3>
                    
                    <table width="100%" cellpadding="8" cellspacing="0">
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; width: 140px;">Name:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${data.guestName}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Email:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">
                          <a href="mailto:${data.guestEmail}" style="color: #7c3aed; text-decoration: none;">${data.guestEmail}</a>
                        </td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Phone:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${data.guestPhone}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Booking Details -->
          <tr>
            <td style="padding: 0 30px 20px 30px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fef3c7; border-radius: 8px; overflow: hidden;">
                <tr>
                  <td style="padding: 20px;">
                    <h3 style="margin: 0 0 15px 0; color: #d97706; font-size: 18px;">📅 Booking Details</h3>
                    
                    <table width="100%" cellpadding="8" cellspacing="0">
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; width: 140px;">Tour:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${data.tourTitle}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Date:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${new Date(data.bookingDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</td>
                      </tr>
                      ${data.timeSlot ? `
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Time:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${data.timeSlot}</td>
                      </tr>
                      ` : ''}
                      <tr>
                        <td style="color: #6b7280; font-size: 14px;">Guests:</td>
                        <td style="color: #1f2937; font-size: 14px; font-weight: 600;">${data.adults} Adult${data.adults > 1 ? 's' : ''}${data.children > 0 ? `, ${data.children} Child${data.children > 1 ? 'ren' : ''}` : ''}</td>
                      </tr>
                      <tr>
                        <td style="color: #6b7280; font-size: 14px; border-top: 2px solid #fde68a; padding-top: 12px;">Total:</td>
                        <td style="color: #d97706; font-size: 18px; font-weight: bold; border-top: 2px solid #fde68a; padding-top: 12px;">$${data.totalPrice.toFixed(2)}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Review Button -->
          <tr>
            <td style="padding: 0 30px 40px 30px; text-align: center;">
              <a href="${data.siteUrl}/reviews/new?bookingId=${data.bookingId}" style="display: inline-block; background-color: #7c3aed; color: #ffffff; text-decoration: none; padding: 14px 40px; border-radius: 6px; font-weight: bold; font-size: 16px;">
                Leave a Review →
              </a>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 10px 0; color: #1f2937; font-size: 16px; font-weight: bold;">Bali Adventours</p>
              <p style="margin: 0 0 5px 0; color: #6b7280; font-size: 13px;">Your Adventure Partner in Paradise</p>
              <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                📧 info@baliadventours.com | 📱 +62 XXX XXX XXXX
              </p>
              <p style="margin: 15px 0 0 0; color: #9ca3af; font-size: 11px;">
                © 2024 Bali Adventours. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;
}

async function sendEmail(to: string, subject: string, htmlContent: string) {
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'accept': 'application/json',
      'api-key': BREVO_API_KEY,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      sender: { email: FROM_EMAIL, name: FROM_NAME },
      to: [{ email: to }],
      subject: subject,
      htmlContent: htmlContent,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Brevo API error: ${error}`);
  }

  return response;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { type, data } = await req.json();

    if (!BREVO_API_KEY) {
      throw new Error('BREVO_API_KEY is not configured');
    }

    // Fetch email settings
    const emailSettings = await fetchEmailSettings();

    // Send customer booking confirmation
    if (type === 'booking_confirmation') {
      const emailData = data as BookingEmailData;
      const htmlContent = generateCustomerEmailHTML(emailData, emailSettings);
      
      await sendEmail(
        emailData.to,
        emailSettings.bookingConfirmationSubject.replace('{tourTitle}', emailData.tourTitle),
        htmlContent
      );

      return new Response(
        JSON.stringify({ success: true, message: 'Customer email sent successfully' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Send admin notification
    if (type === 'admin_notification') {
      const emailData = data as AdminEmailData;
      const adminEmail = Deno.env.get('ADMIN_EMAIL') || 'admin@yourdomain.com';
      const htmlContent = generateAdminEmailHTML(emailData, emailSettings);
      
      await sendEmail(
        adminEmail,
        `🔔 New Booking: ${emailData.tourTitle} - ${emailData.guestName}`,
        htmlContent
      );

      return new Response(
        JSON.stringify({ success: true, message: 'Admin email sent successfully' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Send both customer and admin emails
    if (type === 'booking_complete') {
      const customerData = data.customer as BookingEmailData;
      const adminData = data.admin as AdminEmailData;
      const adminEmail = Deno.env.get('ADMIN_EMAIL') || 'admin@yourdomain.com';

      // Send customer email
      const customerHtml = generateCustomerEmailHTML(customerData, emailSettings);
      await sendEmail(
        customerData.to,
        emailSettings.bookingConfirmationSubject.replace('{tourTitle}', customerData.tourTitle),
        customerHtml
      );

      // Send admin email
      const adminHtml = generateAdminEmailHTML(adminData, emailSettings);
      await sendEmail(
        adminEmail,
        `🔔 New Booking: ${adminData.tourTitle} - ${adminData.guestName}`,
        adminHtml
      );

      return new Response(
        JSON.stringify({ success: true, message: 'Both emails sent successfully' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Send status change email
    if (type === 'status_change') {
      const emailData = data as StatusChangeEmailData;
      const htmlContent = generateStatusChangeEmailHTML(emailData, emailSettings);
      
      await sendEmail(
        emailData.to,
        emailSettings.statusUpdateSubject.replace('{tourTitle}', emailData.tourTitle),
        htmlContent
      );

      return new Response(
        JSON.stringify({ success: true, message: 'Status change email sent successfully' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Send trip reminder email
    if (type === 'trip_reminder') {
      const emailData = data as TripReminderEmailData;
      const htmlContent = generateTripReminderEmailHTML(emailData, emailSettings);
      
      await sendEmail(
        emailData.to,
        emailSettings.tripReminderSubject.replace('{tourTitle}', emailData.tourTitle),
        htmlContent
      );

      return new Response(
        JSON.stringify({ success: true, message: 'Trip reminder email sent successfully' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Send review reminder email
    if (type === 'review_reminder') {
      const emailData = data as ReviewReminderEmailData;
      const htmlContent = generateReviewReminderEmailHTML(emailData, emailSettings);
      
      await sendEmail(
        emailData.to,
        emailSettings.reviewRequestSubject,
        htmlContent
      );

      return new Response(
        JSON.stringify({ success: true, message: 'Review reminder email sent successfully' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Invalid email type' }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error sending email:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});