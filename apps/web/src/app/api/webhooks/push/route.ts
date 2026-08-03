import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: Request) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dummy.supabase.co';
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'dummy';
    const supabase = createClient(supabaseUrl, supabaseKey);

    const payload = await req.json();
    
    // Determine if we need to send a notification based on the payload
    let title = '';
    let body = '';

    if (payload.table === 'orders') {
      if (payload.type === 'INSERT' && payload.record.status === 'NEW') {
        title = '🚨 New Order Alert';
        body = 'A new order has just arrived in the queue!';
      } else if (payload.type === 'UPDATE') {
        const oldStatus = payload.old_record?.status;
        const newStatus = payload.record?.status;
        if (oldStatus !== newStatus && newStatus === 'SCHEDULED') {
          title = '🗓️ Order Scheduled';
          body = 'An order has been scheduled for follow-up.';
        } else if (oldStatus !== newStatus && newStatus === 'CANCELLED') {
          title = '⚠️ Abandoned Order';
          body = 'An order was just marked as cancelled/abandoned.';
        }
      }
    } else if (payload.table === 'abandoned_carts') {
      if (payload.type === 'INSERT') {
        title = '🛒 Abandoned Cart';
        body = 'A new abandoned cart needs recovery!';
      }
    }

    if (!title) {
      return NextResponse.json({ success: true, message: 'Event ignored' });
    }

    const assignedRepId = payload.record?.assigned_call_rep_id;
    if (!assignedRepId) {
      console.log('No assigned rep for this event. Skipping push notification.');
      return NextResponse.json({ success: true, message: 'Event ignored - no assigned rep' });
    }

    // Fetch push tokens for the assigned rep
    const { data: tokens, error } = await supabase
      .from('push_tokens')
      .select('token')
      .eq('user_id', assignedRepId);
    
    if (error || !tokens || tokens.length === 0) {
      console.log(`No tokens found to send push notifications for user ${assignedRepId}`);
      return NextResponse.json({ success: true, message: 'No tokens found' });
    }

    // Prepare Expo push messages
    const messages = tokens.map((t) => ({
      to: t.token,
      sound: 'default',
      title,
      body,
      data: { url: '/call-center' },
    }));

    // Send the notifications
    const response = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Accept-encoding': 'gzip, deflate',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(messages),
    });

    const result = await response.json();
    console.log('Expo Push API response:', result);

    return NextResponse.json({ success: true, result });
  } catch (error: any) {
    console.error('Webhook error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
