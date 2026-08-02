import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY || 're_dummy_build_key');

const BRAND_COLOR = "#0f172a";
const ACCENT_COLOR = "#10b981"; // emerald-500
// Logo URL - using a placeholder nature/botanics image if actual logo isn't hosted yet
const LOGO_URL = "https://images.unsplash.com/photo-1491147334573-44cbb4602074?w=150&q=80"; 

export async function sendCustomerReceiptEmail(
  toEmail: string,
  customerName: string,
  orderId: string,
  productName: string,
  quantity: number,
  totalAmount: number,
  deliveryAddress: string
) {
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: ${BRAND_COLOR};">
      <div style="text-align: center; padding: 30px 0; background-color: #f8fafc; border-bottom: 3px solid ${ACCENT_COLOR};">
        <h1 style="margin: 0; font-size: 24px; color: ${BRAND_COLOR};">Mufasa Botanics</h1>
        <p style="margin: 5px 0 0; color: #64748b;">Order Confirmation</p>
      </div>
      
      <div style="padding: 30px;">
        <h2 style="font-size: 20px; margin-top: 0;">Hi ${customerName},</h2>
        <p style="line-height: 1.6; color: #334155;">Thank you for your order! We have received it and are currently processing it. A member of our team will contact you shortly to confirm delivery details.</p>
        
        <div style="background-color: #f8fafc; border-radius: 8px; padding: 20px; margin: 30px 0;">
          <h3 style="margin-top: 0; font-size: 16px; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px;">Order Summary (ID: #${orderId.slice(0,8)})</h3>
          
          <table style="width: 100%; margin-top: 15px;">
            <tr>
              <td style="padding: 8px 0; color: #64748b;">Product</td>
              <td style="padding: 8px 0; text-align: right; font-weight: bold;">${quantity}x ${productName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b;">Total Amount</td>
              <td style="padding: 8px 0; text-align: right; font-weight: bold; color: ${ACCENT_COLOR};">₦${totalAmount.toLocaleString()}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b;">Payment Method</td>
              <td style="padding: 8px 0; text-align: right; font-weight: bold;">Payment on Delivery</td>
            </tr>
          </table>
        </div>

        <h3 style="font-size: 16px; margin-top: 30px;">Delivery Address</h3>
        <p style="line-height: 1.6; color: #334155; background-color: #f8fafc; padding: 15px; border-radius: 8px;">
          ${deliveryAddress}
        </p>

        <p style="line-height: 1.6; color: #334155; margin-top: 30px;">
          If you need to make any changes to your order, please reply directly to this email or wait for our call center representative to contact you.
        </p>
        
        <p style="line-height: 1.6; color: #334155; margin-top: 30px;">
          Warm regards,<br>
          <strong>The Mufasa Botanics Team</strong>
        </p>
      </div>
      
      <div style="text-align: center; padding: 20px; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0;">
        © ${new Date().getFullYear()} Mufasa Botanics. All rights reserved.
      </div>
    </div>
  `;

  try {
    await resend.emails.send({
      from: 'Mufasa Botanics <sales@mufasalab.com>',
      to: toEmail,
      subject: `Order Confirmation - #${orderId.slice(0,8)}`,
      html
    });
    return { success: true };
  } catch (error) {
    console.error("Failed to send receipt email:", error);
    return { success: false, error };
  }
}

export async function sendNewLeadAlertEmail(
  toEmails: string[],
  customerName: string,
  customerPhone: string,
  orderId: string,
  productName: string,
  quantity: number,
  totalAmount: number,
  deliveryAddress: string
) {
  if (!toEmails || toEmails.length === 0) return { success: false, error: "No admin emails provided" };

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: ${BRAND_COLOR};">
      <div style="padding: 20px; background-color: ${ACCENT_COLOR}; color: white; border-radius: 8px 8px 0 0;">
        <h2 style="margin: 0; font-size: 20px;">🚨 New Lead Alert!</h2>
      </div>
      
      <div style="padding: 30px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 8px 8px;">
        <p style="margin-top: 0; font-size: 16px;">A new order has been placed on the funnel.</p>
        
        <div style="margin: 20px 0;">
          <h3 style="font-size: 14px; text-transform: uppercase; color: #64748b; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px;">Customer Details</h3>
          <p><strong>Name:</strong> ${customerName}</p>
          <p><strong>Phone:</strong> <a href="tel:${customerPhone}">${customerPhone}</a></p>
          <p><strong>Address:</strong> ${deliveryAddress}</p>
        </div>

        <div style="margin: 20px 0;">
          <h3 style="font-size: 14px; text-transform: uppercase; color: #64748b; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px;">Order Details (#${orderId.slice(0,8)})</h3>
          <p><strong>Product:</strong> ${quantity}x ${productName}</p>
          <p><strong>Total Value:</strong> ₦${totalAmount.toLocaleString()}</p>
        </div>

        <div style="margin-top: 30px; text-align: center;">
          <a href="https://mufasa-lab.vercel.app/call-center" style="display: inline-block; background-color: ${BRAND_COLOR}; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Go to Call Center Dashboard</a>
        </div>
      </div>
    </div>
  `;

  try {
    await resend.emails.send({
      from: 'Mufasa System <sales@mufasalab.com>',
      to: toEmails,
      subject: `🚨 New Lead: ₦${totalAmount.toLocaleString()} from ${customerName}`,
      html
    });
    return { success: true };
  } catch (error) {
    console.error("Failed to send lead alert email:", error);
    return { success: false, error };
  }
}
