import { createClientFromRequest } from 'npm:@base44/sdk@0.8.53';
import { newToken, clip, replyUrl, emailContact } from '../../shared/inbox.ts';

// Admin reply to a volunteer sign-up. Sends the email and keeps the reply in the
// volunteer's inbox conversation so the thread stays complete in one place.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Admins only' }, { status: 403 });

    const { signup_id, subject, message } = await req.json();
    if (!signup_id || !subject || !message) {
      return Response.json({ error: 'signup_id, subject, and message are required' }, { status: 400 });
    }

    const signup = await base44.asServiceRole.entities.VolunteerSignup.get(signup_id);
    if (!signup) return Response.json({ error: 'Sign-up not found' }, { status: 404 });
    if (!signup.email) return Response.json({ error: 'This sign-up has no email address' }, { status: 400 });

    // Find the existing conversation for this sign-up, or open one.
    const found = await base44.asServiceRole.entities.InboxThread.filter({ volunteer_signup_id: signup_id });
    const rows = Array.isArray(found) ? found : (found && found.items) || [];
    let thread: any = rows[0];

    if (!thread) {
      thread = await base44.asServiceRole.entities.InboxThread.create({
        contact_name: signup.name || signup.email,
        contact_email: String(signup.email).toLowerCase(),
        category: 'volunteer',
        subject: subject,
        status: 'waiting',
        priority: 'normal',
        source: 'volunteer-page',
        volunteer_signup_id: signup_id,
        opportunity_title: signup.opportunity_title,
        reply_token: newToken(),
        last_message_at: new Date().toISOString(),
        last_message_preview: clip(message),
        last_direction: 'outbound',
        message_count: 0,
        unread_for_staff: false,
      });
    }

    const delivery = await emailContact(base44, {
      to: signup.email,
      name: signup.name,
      subject,
      message,
      replyLink: replyUrl(thread.reply_token),
      replyLabel: 'Write back',
      intro: 'Thank you for offering to volunteer with us.',
    });

    await base44.asServiceRole.entities.InboxMessage.create({
      thread_id: thread.id,
      contact_email: thread.contact_email,
      direction: 'outbound',
      channel: 'email',
      author_name: user.full_name || user.email,
      author_email: user.email,
      subject: subject,
      body: message,
      email_delivery: delivery.status,
      delivery_note: delivery.note || undefined,
    });

    await base44.asServiceRole.entities.InboxThread.update(thread.id, {
      status: 'waiting',
      last_message_at: new Date().toISOString(),
      last_message_preview: clip(message),
      last_direction: 'outbound',
      message_count: (thread.message_count || 0) + 1,
      unread_for_staff: false,
      assigned_to: thread.assigned_to || user.full_name || user.email,
    });

    await base44.asServiceRole.entities.VolunteerSignup.update(signup_id, {
      responded_date: new Date().toISOString(),
    });

    return Response.json({
      ok: true,
      sent_to: signup.email,
      email_status: delivery.status,
      delivery_note: delivery.note,
      reply_link: replyUrl(thread.reply_token),
    });
  } catch (error: any) {
    console.log('replyToVolunteer error: ' + error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}