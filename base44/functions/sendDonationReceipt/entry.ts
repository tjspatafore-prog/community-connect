import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { recordAuditEvent } from "../../shared/audit.ts";

// Admin-only: emails a donor their year-end tax receipt PDF (built in the
// admin dashboard). The recipient must already exist in our donation records,
// so this endpoint cannot be used to mail arbitrary addresses.
const MAX_BASE64_CHARS = 6 * 1024 * 1024;

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function escapeHtml(text: string): string {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function safeFileName(raw: string): string {
  const base = String(raw || '').replace(/[^A-Za-z0-9._-]/g, '_');
  const withExt = /\.pdf$/i.test(base) ? base : `${base || 'DEGCA-Tax-Receipt'}.pdf`;
  return withExt.slice(-90);
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Admin access required' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const email = String(body.donor_email || '').trim().toLowerCase();
    const taxYear = Number(body.year);
    const total = Number(body.total) || 0;
    const count = Number(body.count) || 0;
    const pdfBase64 = typeof body.pdf_base64 === 'string' ? body.pdf_base64.replace(/^data:application\/pdf;base64,/, '') : '';

    if (!email || !EMAIL_RE.test(email)) {
      return Response.json({ error: 'A valid donor email is required' }, { status: 400 });
    }
    if (!Number.isFinite(taxYear) || taxYear < 2000 || taxYear > 2100) {
      return Response.json({ error: 'A valid tax year is required' }, { status: 400 });
    }
    if (!pdfBase64) {
      return Response.json({ error: 'Receipt file is missing' }, { status: 400 });
    }
    if (pdfBase64.length > MAX_BASE64_CHARS) {
      return Response.json({ error: 'Receipt file is too large' }, { status: 400 });
    }

    // Only donors we already have on record may receive a receipt.
    const [byDonation, byProfile] = await Promise.all([
      base44.asServiceRole.entities.Donation.filter({ donor_email: email }, '-created_date', 1),
      base44.asServiceRole.entities.DonorProfile.filter({ email: email }, '-created_date', 1),
    ]);
    if (!byDonation.length && !byProfile.length) {
      return Response.json({ error: 'No donation records found for that email' }, { status: 404 });
    }

    const donorName = String(body.donor_name || 'Friend').slice(0, 120);
    const amountText = `$${total.toFixed(2)}`;
    const giftText = `${count} gift${count === 1 ? '' : 's'}`;

    const html = `<div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto; color: #3d2b1f;">
  <p style="font-size: 18px; margin: 0 0 6px;">Your ${taxYear} donation receipt</p>
  <p style="color: #7a6a5a; font-size: 14px; margin: 0 0 20px;">DEGCA Foundation · 783 S Panorama Dr, Cedar City, UT 84720</p>
  <p style="font-size: 15px; line-height: 1.7; margin: 0 0 14px;">Dear ${escapeHtml(donorName)},</p>
  <p style="font-size: 15px; line-height: 1.7; margin: 0 0 14px;">Thank you for your generosity. Your official receipt for ${taxYear} is attached as a PDF. It lists your ${giftText} totaling ${amountText}, each with its date, so you can use it when you file.</p>
  <p style="font-size: 15px; line-height: 1.7; margin: 0 0 14px;">If anything on the receipt looks wrong, simply reply to this email and we will correct it.</p>
  <p style="font-size: 15px; line-height: 1.7; margin: 24px 0 0;">With gratitude,<br/>The DEGCA Foundation Team</p>
  <hr style="border: none; border-top: 1px solid #e8ddd0; margin: 28px 0;" />
  <p style="font-size: 12px; color: #8a7868; line-height: 1.6;">This receipt was prepared from our donation records. It is not tax advice — please confirm deductibility with a qualified tax professional.</p>
</div>`;

    const text = `Dear ${donorName},\n\nThank you for your generosity. Your official ${taxYear} donation receipt is attached as a PDF. It lists your ${giftText} totaling ${amountText}.\n\nIf anything looks wrong, reply to this email and we will correct it.\n\nWith gratitude,\nThe DEGCA Foundation Team\nDEGCA Foundation · 783 S Panorama Dr, Cedar City, UT 84720\n\nThis receipt was prepared from our donation records and is not tax advice.`;

    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: email,
        from_name: 'DEGCA Foundation',
        subject: `Your ${taxYear} donation receipt from DEGCA Foundation`,
        html,
        text,
        attachments: [{ filename: safeFileName(body.filename), content: pdfBase64 }],
        category: 'transactional',
      });
    } catch (sendError) {
      await recordAuditEvent(base44, {
        actor_email: user.email,
        actor_name: user.full_name,
        actor_role: user.role,
        action: 'receipt_email_failed',
        category: 'payment',
        target_type: 'donation',
        target_label: `${taxYear} tax receipt`,
        outcome: 'failure',
        details: `${giftText} · ${amountText}`,
      });
      return Response.json({ error: 'The email could not be sent. Try downloading the PDF instead.' }, { status: 502 });
    }

    await recordAuditEvent(base44, {
      actor_email: user.email,
      actor_name: user.full_name,
      actor_role: user.role,
      action: 'receipt_emailed',
      category: 'payment',
      target_type: 'donation',
      target_label: `${taxYear} tax receipt`,
      outcome: 'success',
      details: `${giftText} · ${amountText}`,
    });

    return Response.json({ success: true, sent_to: email, year: taxYear, total, count });
  } catch (error) {
    console.error('sendDonationReceipt error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}