// Shared helpers for website communications: thread summaries, notification
// emails, and the private reply link. Used by the inbox functions only.

export const APP_URL = 'https://degca.org';

export const CATEGORY_LABELS: Record<string, string> = {
  volunteer: 'Volunteer',
  penpal: 'PenPal',
  prayer_warrior: 'Prayer Warrior',
  general: 'General Contact',
  sponsor: 'Sponsorship',
  update_request: 'Update Request',
  other: 'Other',
};

export function categoryLabel(value: string): string {
  return CATEGORY_LABELS[value] || 'Message';
}

export function newToken(): string {
  return (crypto.randomUUID() + crypto.randomUUID()).replace(/-/g, '');
}

export function esc(value: unknown): string {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function paragraphs(text: unknown): string {
  return String(text || '')
    .split(/\n{2,}/)
    .map((block) => '<p style="margin:0 0 14px;line-height:1.65;">' + esc(block).replace(/\n/g, '<br/>') + '</p>')
    .join('');
}

export function clip(text: unknown, max = 160): string {
  const flat = String(text || '').replace(/\s+/g, ' ').trim();
  return flat.length > max ? flat.slice(0, max - 1).trimEnd() + '…' : flat;
}

export function replyUrl(token: string): string {
  return APP_URL + '/messages/' + token;
}

// Shared warm email shell so every notification matches the site.
export function shell(headline: string, inner: string, ctaLabel?: string, ctaUrl?: string): string {
  const button = ctaLabel && ctaUrl
    ? '<p style="margin:26px 0 0;"><a href="' + esc(ctaUrl) + '" style="display:inline-block;background:#e67428;color:#000000;text-decoration:none;font-weight:700;padding:14px 26px;border-radius:24px;">' + esc(ctaLabel) + '</a></p>'
    : '';
  return '<div style="background:#fbf8f4;padding:28px 16px;font-family:\'Plus Jakarta Sans\',Helvetica,Arial,sans-serif;color:#372111;">' +
    '<div style="max-width:580px;margin:0 auto;background:#fefdfb;border:1px solid #e5e7eb;border-radius:24px;overflow:hidden;">' +
    '<div style="background:#e67428;padding:20px 30px;">' +
    '<img src="https://media.base44.com/images/public/6a72773b82427ce221f0dbca/ed5e62531_logo.png" alt="DEGCA" width="34" height="34" style="border-radius:50%;vertical-align:middle;margin-right:10px;background:#ffffff;" />' +
    '<span style="font-family:Fraunces,Georgia,serif;font-size:19px;font-weight:700;color:#000000;vertical-align:middle;">Community Connect</span>' +
    '</div>' +
    '<div style="padding:30px;">' +
    '<h1 style="font-family:Fraunces,Georgia,serif;font-size:23px;line-height:1.25;margin:0 0 16px;color:#372111;font-weight:600;">' + esc(headline) + '</h1>' +
    inner +
    button +
    '<p style="margin:30px 0 0;font-size:12px;color:#7a6352;line-height:1.6;">David E. Gregory Christian Academy · Ghana<br/>This message was sent from the website at <a href="' + APP_URL + '" style="color:#7a6352;">degca.org</a>.</p>' +
    '</div></div></div>';
}

export async function adminEmails(base44: any): Promise<string[]> {
  try {
    const found = await base44.asServiceRole.entities.User.filter({ role: 'admin' });
    const users = Array.isArray(found) ? found : (found && found.items) || [];
    return users.map((u: any) => u.email).filter(Boolean).slice(0, 5);
  } catch (e) {
    return [];
  }
}

// Tell every admin that a new message needs a reply. Returns how many landed.
export async function notifyStaff(base44: any, thread: any, messageBody: string): Promise<number> {
  const admins = await adminEmails(base44);
  if (admins.length === 0) return 0;
  const label = categoryLabel(thread.category);
  const details =
    '<p style="margin:0 0 14px;font-size:14px;color:#7a6352;">' +
    esc(label) + (thread.subject ? ' · ' + esc(thread.subject) : '') +
    '</p>' +
    '<p style="margin:0 0 4px;font-size:14px;"><strong>' + esc(thread.contact_name) + '</strong></p>' +
    '<p style="margin:0 0 16px;font-size:14px;"><a href="mailto:' + esc(thread.contact_email) + '" style="color:#e67428;">' + esc(thread.contact_email) + '</a></p>' +
    '<div style="background:#fbf8f4;border:1px solid #e5e7eb;border-radius:16px;padding:16px;font-size:15px;">' + paragraphs(messageBody) + '</div>' +
    (thread.child_name ? '<p style="margin:14px 0 0;font-size:13px;color:#7a6352;">Matched child: ' + esc(thread.child_name) + '</p>' : '') +
    (thread.opportunity_title ? '<p style="margin:14px 0 0;font-size:13px;color:#7a6352;">Volunteer sign-up: ' + esc(thread.opportunity_title) + '</p>' : '');

  const html = shell('New ' + label.toLowerCase() + ' message from ' + thread.contact_name, details, 'Open the inbox', APP_URL + '/admin');
  let sent = 0;
  for (const to of admins) {
    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to,
        subject: 'New ' + label + ' message — ' + thread.contact_name,
        html,
        category: 'transactional',
      });
      sent += 1;
    } catch (e) {
      // A failed admin notice must never block saving the visitor's message.
    }
  }
  return sent;
}

// Email one correspondent. Returns the delivery outcome so the inbox can be honest.
export async function emailContact(base44: any, opts: {
  to: string;
  name?: string;
  subject?: string;
  message: string;
  replyLink: string;
  replyLabel?: string;
  intro?: string;
}): Promise<{ status: 'sent' | 'failed'; note: string }> {
  const first = (opts.name || 'there').split(' ')[0];
  const inner =
    '<p style="margin:0 0 14px;font-size:15px;">Hi ' + esc(first) + ',</p>' +
    (opts.intro ? '<p style="margin:0 0 14px;font-size:15px;color:#372111;">' + esc(opts.intro) + '</p>' : '') +
    '<div style="background:#fbf8f4;border:1px solid #e5e7eb;border-radius:16px;padding:16px;font-size:15px;">' + paragraphs(opts.message) + '</div>' +
    '<p style="margin:16px 0 0;font-size:13px;color:#7a6352;">Reply on the website using the button below so your answer reaches our team.</p>';

  const html = shell('A message from the DEGCA team', inner, opts.replyLabel || 'Write back', opts.replyLink);

  try {
    await base44.asServiceRole.integrations.Core.SendEmail({
      to: opts.to,
      subject: opts.subject || 'A message from the DEGCA team',
      html,
      category: 'transactional',
    });
    return { status: 'sent', note: '' };
  } catch (e: any) {
    return {
      status: 'failed',
      note: 'Email copy could not be delivered to ' + opts.to + '. Share this reply link with them directly: ' + opts.replyLink,
    };
  }
}