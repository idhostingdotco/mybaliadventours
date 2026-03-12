import { createClient } from '@supabase/supabase-js';

// Initialize Supabase with service role key for server-side operations
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(request: Request) {
  // Verify the request is from Vercel Cron (security check)
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    console.error('Unauthorized cron request');
    return new Response(
      JSON.stringify({ error: 'Unauthorized' }), 
      { status: 401, headers: { 'Content-Type': 'application/json' } }
    );
  }

  console.log('Starting email reminders cron job...');
  
  let tripCount = 0;
  let reviewCount = 0;
  const errors: string[] = [];

  try {
    // ============================================================================
    // SEND TRIP REMINDERS (1 day before trip)
    // ============================================================================
    console.log('Fetching bookings needing trip reminders...');
    
    const { data: tripBookings, error: tripError } = await supabase
      .rpc('get_bookings_needing_trip_reminder');
    
    if (tripError) {
      console.error('Error fetching trip bookings:', tripError);
      errors.push(`Trip fetch error: ${tripError.message}`);
    } else if (tripBookings && tripBookings.length > 0) {
      console.log(`Found ${tripBookings.length} bookings needing trip reminders`);
      
      for (const booking of tripBookings) {
        try {
          // Send trip reminder email
          const { error: emailError } = await supabase.functions.invoke('send-booking-email', {
            body: {
              type: 'trip_reminder',
              data: {
                to: booking.guest_email,
                guestName: booking.guest_name,
                bookingId: booking.booking_id,
                tourTitle: booking.tour_title,
                tourLocation: booking.tour_location,
                bookingDate: booking.booking_date,
                timeSlot: booking.time_slot,
                adults: booking.adults,
                children: booking.children,
                packageName: booking.package_name,
                totalPrice: booking.total_price,
                specialRequests: booking.special_requests
              }
            }
          });
          
          if (emailError) {
            console.error(`Failed to send trip reminder to ${booking.guest_email}:`, emailError);
            errors.push(`Trip email failed for ${booking.booking_id}: ${emailError.message}`);
            continue;
          }
          
          // Mark as sent
          const { error: markError } = await supabase.rpc('mark_trip_reminder_sent', {
            booking_id_param: booking.booking_id
          });
          
          if (markError) {
            console.error(`Failed to mark trip reminder as sent for ${booking.booking_id}:`, markError);
            errors.push(`Mark sent failed for ${booking.booking_id}: ${markError.message}`);
          } else {
            tripCount++;
            console.log(`✅ Trip reminder sent to ${booking.guest_email} for ${booking.tour_title}`);
          }
        } catch (err: any) {
          console.error(`Error processing trip reminder for ${booking.booking_id}:`, err);
          errors.push(`Trip processing error for ${booking.booking_id}: ${err.message}`);
        }
      }
    } else {
      console.log('No trip reminders to send today');
    }

    // ============================================================================
    // SEND REVIEW REMINDERS (1 day after trip)
    // ============================================================================
    console.log('Fetching bookings needing review reminders...');
    
    const { data: reviewBookings, error: reviewError } = await supabase
      .rpc('get_bookings_needing_review_reminder');
    
    if (reviewError) {
      console.error('Error fetching review bookings:', reviewError);
      errors.push(`Review fetch error: ${reviewError.message}`);
    } else if (reviewBookings && reviewBookings.length > 0) {
      console.log(`Found ${reviewBookings.length} bookings needing review reminders`);
      
      for (const booking of reviewBookings) {
        try {
          // Send review reminder email
          const { error: emailError } = await supabase.functions.invoke('send-booking-email', {
            body: {
              type: 'review_reminder',
              data: {
                to: booking.guest_email,
                guestName: booking.guest_name,
                bookingId: booking.booking_id,
                tourTitle: booking.tour_title,
                tourLocation: booking.tour_location,
                bookingDate: booking.booking_date,
                timeSlot: booking.time_slot,
                adults: booking.adults,
                children: booking.children,
                totalPrice: booking.total_price,
                siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://baliadventours.vercel.app'
              }
            }
          });
          
          if (emailError) {
            console.error(`Failed to send review reminder to ${booking.guest_email}:`, emailError);
            errors.push(`Review email failed for ${booking.booking_id}: ${emailError.message}`);
            continue;
          }
          
          // Mark as sent
          const { error: markError } = await supabase.rpc('mark_review_reminder_sent', {
            booking_id_param: booking.booking_id
          });
          
          if (markError) {
            console.error(`Failed to mark review reminder as sent for ${booking.booking_id}:`, markError);
            errors.push(`Mark sent failed for ${booking.booking_id}: ${markError.message}`);
          } else {
            reviewCount++;
            console.log(`✅ Review reminder sent to ${booking.guest_email} for ${booking.tour_title}`);
          }
        } catch (err: any) {
          console.error(`Error processing review reminder for ${booking.booking_id}:`, err);
          errors.push(`Review processing error for ${booking.booking_id}: ${err.message}`);
        }
      }
    } else {
      console.log('No review reminders to send today');
    }

    // ============================================================================
    // RETURN RESULT
    // ============================================================================
    const result = {
      success: true,
      timestamp: new Date().toISOString(),
      tripRemindersSent: tripCount,
      reviewRemindersSent: reviewCount,
      totalSent: tripCount + reviewCount,
      errors: errors.length > 0 ? errors : undefined
    };
    
    console.log('Cron job completed:', result);
    
    return new Response(
      JSON.stringify(result),
      { 
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );

  } catch (error: any) {
    console.error('Fatal error in cron job:', error);
    
    return new Response(
      JSON.stringify({ 
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      }),
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}
