import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';
import { recordAuditEvent } from "../../shared/audit.ts";

// Admin-only: writes and sends (or records) a thank-you letter for a donor's
// giving year, and keeps one ThankYouLog row per donor per year so outreach is
// never duplicated.
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function escapeHtml(text: string): string {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function fallbackLetter(name: string, year: number, totalText: string, count: number, monthly: boolean): string {
  const giving = monthly
    ? `your faithful monthly support throughout ${year}`
    : `your ${count} gift${count === 1 ? '' : 's'} in ${year}`;
  return `We are writing to say thank you. Because of ${giving} — ${totalText} in all — children at the David E. Gregory Christian Academy are being fed, taught, cared for, and reminded that they are deeply loved.\n\nYour generosity is not a transaction to us. It is hope, handed forward one child at a time, and we do not take it for granted.\n\nThank you for standing with these children and with our team in Ghana.`;
}

async function writeLetter(apiKey: string | undefined, payload: {
  name: string;
  year: number;
  totalText: string;
  count: number;
  monthly: boolean;
}): Promise<string | null> {
  if (!apiKey) return null;
  const systemPrompt =
    'You write short thank-you letters for DEGCA Foundation, which supports the David E. Gregory Christian Academy in Ghana — a Christian school helping children discover and maximize their God-given potential. Write warmly and personally, in plain text, with a gentle Christian perspective. Two to three short paragraphs. No greeting line, no sign-off, no markdown, no bullet points.';
  const userPrompt = `Write the body of a thank-you letter to ${payload.name}, who gave ${payload.totalText} to DEGCA in ${payload.year}${
    payload.monthly ? ' as an ongoing monthly supporter' : ''
  } across ${payload.count} gift${payload.count === 1 ? '' : 's'}. Reference how their giving supports the children's education, meals, healthcare, and spiritual growth. Keep it under 170 words.`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      signal: AbortSignal.timeout(25000),
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-5',
        max_tokens: 600,
        system: systemPrompt,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    });
    if (!response.ok) {
      console.error('Claude API error:', response.status, await response.text());
      return null;
    }
    const data = await response.json();
    const text = (data.content || [])
      .filter((block: any) => block.type === 'text')
      .map((block: any) => block.text)
      .join('\n')
      .trim();
    return text || null;
  } catch (error) {
    console.error('Claude letter generation failed:', error);
    return null;
  }
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Admin access required' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const email = String(body.donor_email || '').trim().toLowerCase();
    const giftYear = Number(body.year);
    const total = Number(body.total) || 0;
    const count = Number(body.count) || 0;
    const monthly = Boolean(body.monthly);
    const method = body.method === 'recorded' ? 'recorded' : 'email';

    if (!email || !EMAIL_RE.test(email)) {
      return Response.json({ error: 'A valid donor email is required' }, { status: 400 });
    }
    if (!Number.isFinite(giftYear) || giftYear < 2000 || giftYear > 2100) {
      return Response.json({ error: 'A valid giving year is required' }, { status: 400 });
    }

    // Only donors already on record may be thanked through this endpoint.
    const [byDonation, byProfile] = await Promise.all([
      base44.asServiceRole.entities.Donation.filter({ donor_email: email }, '-created_date', 1),
      base44.asServiceRole.entities.DonorProfile.filter({ email: email }, '-created_date', 1),
    ]);
    if (!byDonation.length && !byProfile.length) {
      return Response.json({ error: 'No donation records found for that email' }, { status: 404 });
    }

    const donorName = String(body.donor_name || 'Friend').slice(0, 120);
    const firstName = donorName.split(' ')[0] || donorName;
    const totalText = `$${total.toFixed(2)}`;
    const status = method === 'recorded' ? 'recorded' : 'sent';
    const nowIso = new Date().toISOString();

    if (method === 'email') {
      const letter =
        (await writeLetter(secrets.get('ANTHROPIC_API_KEY'), {
          name: firstName,
          year: giftYear,
          totalText,
          count,
          monthly,
        })) || fallbackLetter(firstName, giftYear, totalText, count, monthly);

      const paragraphs = letter
        .split(/\n{2,}/)
        .map((p) => `<p style="font-size: 15px; line-height: 1.75; margin: 0 0 16px;">${escapeHtml(p.replace(/\n/g, ' '))}</p>`)
        .join('');

      const html = `<div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto; color: #3d2b1f;">
  <div style="border-left: 3px solid #e67e22; padding-left: 16px; margin-bottom: 24px; color: #6b5b4f; font-size: 14px; line-height: 1.6;">
    David E. Gregory Christian Academy · Agona Nsaba, Ghana
  </div>
  <p style="font-size: 15px; line-height: 1.75; margin: 0 0 16px;">Dear ${escapeHtml(donorName)},</p>
  ${paragraphs}
  <p style="font-size: 15px; line-height: 1.75; margin: 24px 0 0;">With gratitude,<br/>The DEGCA Foundation Team</p>
  <hr style="border: none; border-top: 1px solid #e8ddd0; margin: 28px 0;" />
  <p style="font-size: 12px; color: #8a7868; line-height: 1.6;">DEGCA Foundation · 783 S Panorama Dr, Cedar City, UT 84720 · This acknowledgement covers your ${giftYear} giving of ${totalText}.</p>
</div>`;

      const text = `Dear ${donorName},\n\n${letter}\n\nWith gratitude,\nThe DEGCA Foundation Team\nDEGCA Foundation · 783 S Panorama Dr, Cedar City, UT 84720`;

      try {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: email,
          from_name: 'DEGCA Foundation',
          subject: `Thank you for your ${giftYear} giving`,
          html,
          text,
          category: 'transactional',
        });
      } catch (sendError) {
        await recordAuditEvent(base44, {
          actor_email: user.email,
          actor_name: user.full_name,
          actor_role: user.role,
          action: 'thank_you_email_failed',
          category: 'payment',
          target_type: 'donation',
          target_label: `${giftYear} thank-you`,
          outcome: 'failure',
          details: `${count} gifts · ${totalText}`,
        });
        return Response.json({ error: 'The thank-you email could not be sent.' }, { status: 502 });
      }
    }

    const existing = await base44.asServiceRole.entities.ThankYouLog.filter(
      { donor_email: email, gift_year: giftYear },
      '-created_date',
      1
    );

    const payload = {
      donor_email: email,
      donor_name: donorName,
      gift_year: giftYear,
      status,
      method: method === 'recorded' ? 'mail' : 'email',
      sent_date: nowIso,
      total_thanked: total,
      notes: `${count} gift${count === 1 ? '' : 's'}${monthly ? ' · monthly giver' : ''}`,
    };

    const saved = existing.length
      ? await base44.asServiceRole.entities.ThankYouLog.update(existing[0].id, payload)
      : await base44.asServiceRole.entities.ThankYouLog.create(payload);

    await recordAuditEvent(base44, {
      actor_email: user.email,
      actor_name: user.full_name,
      actor_role: user.role,
      action: method === 'email' ? 'thank_you_emailed' : 'thank_you_recorded',
      category: 'payment',
      target_type: 'donation',
      target_label: `${giftYear} thank-you`,
      outcome: 'success',
      details: `${count} gifts · ${totalText}`,
    });

    return Response.json({ success: true, status, log: saved });
  } catch (error) {
    console.error('sendThankYouLetter error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}