import { createClientFromRequest } from 'npm:@base44/sdk@0.8.53';
import { newToken, clip, notifyStaff, CATEGORY_LABELS } from '../../shared/inbox.ts';

// Public intake for every website form, the private reply link, and the PenPal portal.
// No sign-in is required: the long random token is what proves someone belongs to a thread.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json().catch(() => ({}));
    const body = String(payload.body || '').trim();
    if (!body) return Response.json({ error: 'A message is required' }, { status: 400 });
    if (body.length > 6000) return Response.json({ error: 'That message is too long' }, { status: 400 });

    const token = String(payload.reply_token || '').trim();

    // --- Reply inside an existing conversation ---------------------------------
    if (token) {
      const found = await base44.asServiceRole.entities.InboxThread.filter({ reply_token: token });
      const rows = Array.isArray(found) ? found : (found && found.items) || [];
      const thread = rows[0];
      if (!thread) {
        return Response.json({ error: 'This conversation link is no longer valid. Please contact us again.' }, { status: 404 });
      }

      await base44.asServiceRole.entities.InboxMessage.create({
        thread_id: thread.id,
        contact_email: thread.contact_email,
        direction: 'inbound',
        channel: thread.category === 'penpal' ? 'portal' : 'website',
        author_name: thread.contact_name,
        author_email: thread.contact_email,
        body,
        email_delivery: 'not_attempted',
        review_status: thread.category === 'penpal' ? 'pending_review' : 'not_needed',
      });

      await base44.asServiceRole.entities.InboxThread.update(thread.id, {
        last_message_at: new Date().toISOString(),
        last_message_preview: clip(body),
        last_direction: 'inbound',
        message_count: (thread.message_count || 0) + 1,
        unread_for_staff: true,
        status: 'open',
      });

      const staffNotified = await notifyStaff(base44, thread, body);
      return Response.json({ ok: true, thread_id: thread.id, staff_notified: staffNotified });
    }

    // --- Brand new conversation ------------------------------------------------
    const user = await base44.auth.me().catch((e) => (e.status === 401 || e.status === 403 ? null : Promise.reject(e)));

    const email = String(user?.email || payload.email || '').trim().toLowerCase();
    const name = String(user?.full_name || payload.name || '').trim();
    if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return Response.json({ error: 'A valid email address is required so we can write back' }, { status: 400 });
    }
    if (!name) return Response.json({ error: 'Please share your name' }, { status: 400 });

    const requested = String(payload.category || 'general');
    const category = CATEGORY_LABELS[requested] ? requested : 'general';
    const subject = String(payload.subject || '').trim().slice(0, 160) || categoryLabelSubject(category);

    const thread = await base44.asServiceRole.entities.InboxThread.create({
      contact_name: name,
      contact_email: email,
      category,
      subject,
      status: 'new',
      priority: payload.priority === 'high' ? 'high' : 'normal',
      source: String(payload.source || 'website').slice(0, 80),
      child_id: payload.child_id ? String(payload.child_id) : undefined,
      child_name: payload.child_name ? String(payload.child_name) : undefined,
      volunteer_signup_id: payload.volunteer_signup_id ? String(payload.volunteer_signup_id) : undefined,
      opportunity_title: payload.opportunity_title ? String(payload.opportunity_title) : undefined,
      reply_token: newToken(),
      last_message_at: new Date().toISOString(),
      last_message_preview: clip(body),
      last_direction: 'inbound',
      message_count: 1,
      unread_for_staff: true,
    });

    await base44.asServiceRole.entities.InboxMessage.create({
      thread_id: thread.id,
      contact_email: email,
      direction: 'inbound',
      channel: user ? 'portal' : 'website',
      author_name: name,
      author_email: email,
      subject,
      body,
      email_delivery: 'not_attempted',
      review_status: category === 'penpal' ? 'pending_review' : 'not_needed',
    });

    const staffNotified = await notifyStaff(base44, thread, body);
    return Response.json({ ok: true, thread_id: thread.id, reply_token: thread.reply_token, staff_notified: staffNotified });
  } catch (error: any) {
    console.log('submitWebsiteMessage error: ' + error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

function categoryLabelSubject(category: string): string {
  if (category === 'penpal') return 'PenPal note';
  if (category === 'volunteer') return 'Volunteering with DEGCA';
  if (category === 'prayer_warrior') return 'Prayer request';
  if (category === 'sponsor') return 'Sponsorship question';
  return 'Message from the website';
}