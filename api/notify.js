/**
 * Vercel Serverless Function: /api/notify
 * Sends instant real-time email alerts via Resend (https://resend.com)
 * whenever a new booking request is submitted or approved.
 */

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { type, booking, admin_email, resend_api_key } = req.body || {};
    const apiKey = resend_api_key || process.env.RESEND_API_KEY;
    const recipient = admin_email || process.env.ADMIN_EMAIL || "demo@havenstay.com";

    if (!apiKey || !booking) {
      return res.status(200).json({
        ok: true,
        skipped: true,
        reason: "No RESEND_API_KEY configured yet; dashboard real-time notification active."
      });
    }

    let subject = `[HavenStay Suites] New Booking Request ${booking.reference_code} - ${booking.unit_name}`;
    let htmlBody = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 16px;">
        <h2 style="color: #1B4332; margin-top: 0;">🔔 New Staycation Booking Request</h2>
        <p><strong>Reference Code:</strong> ${booking.reference_code}</p>
        <p><strong>Unit:</strong> ${booking.unit_name}</p>
        <p><strong>Guest:</strong> ${booking.guest_name} (${booking.guest_phone} / ${booking.guest_email})</p>
        <p><strong>Check-In:</strong> ${booking.check_in}</p>
        <p><strong>Check-Out:</strong> ${booking.check_out} (${booking.nights} night/s)</p>
        <p><strong>Guests:</strong> ${booking.pax} Pax</p>
        <p><strong>Total Package:</strong> PHP ${Number(booking.total_price).toLocaleString()}</p>
        <p><strong>Reservation Fee Paid (${(booking.payment_method || "").toUpperCase()}):</strong> PHP ${Number(booking.reservation_fee).toLocaleString()} (Ref: ${booking.payment_ref})</p>
        <p><strong>Balance Due at Check-In:</strong> PHP ${Number(booking.balance_due).toLocaleString()}</p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 16px 0;" />
        <p style="font-size: 13px; color: #57534E;">Open your HavenStay Suites Admin Dashboard to verify the payment screenshot and approve this reservation.</p>
      </div>
    `;

    if (type === "BOOKING_STATUS_UPDATE") {
      subject = `[HavenStay Suites] Booking ${booking.reference_code} is now ${booking.status.toUpperCase()}`;
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: "HavenStay Suites Booking <onboarding@resend.dev>",
        to: [recipient],
        subject,
        html: htmlBody
      })
    });

    const data = await response.json();
    return res.status(200).json({ ok: response.ok, data });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
