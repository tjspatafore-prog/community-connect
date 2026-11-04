import { createClientFromRequest } from 'npm:@base44/sdk@0.8.53';
import { newToken, clip, replyUrl, emailContact, categoryLabel, APP_URL } from '../../shared/inbox.ts';

// Staff side: write back inside a conversation (or start one with a new contact).
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Admins only' }, { status: 403 });

    const payload = await req.json().catch(() => ({}));
    const message = String(payload.message || '').trim();
    if (!message) return Response.json({ error: 'A message is required' }, { status: 400 });
    if (message.length > 6000) return Response.json({ error: 'That message is too long' }, { status: 400 });

    const threadId = payload.thread_id ? String(payload.thread_id) : '';
    let thread: any = null;

    if (threadId) {
      thread = await base44.asServiceRole.entities.InboxThread.get(threadId).catch((e: any) => (e.status === 404 ? null : Promise.reject(e)));
      if (!thread) return Response.json({ error: 'Conversation not found' }, { status: 404 });
    } else {
      const email = String(payload.contact_email || '').trim().toLowerCase();
      const name = String(payload.contact_name || '').trim();
      if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        return Response.json({ error: 'A valid email address is required' }, { status: 400 });
      }
      if (!name) return Response.json({ error: 'A name is required' }, { status: 400 });

      const category = categoryLabel(payload.category) === 'Message' ? 'general' : String(payload.category || 'general');
      thread = await base44.asServiceRole.entities.InboxThread.create({
        contact_name: name,
        contact_email: email,
        category,
        subject: String(payload.subject || 'Message from DEGCA').slice(0, 160),
        status: 'waiting',
        priority: 'normal',
        source: 'staff',
        child_id: payload.child_id ? String(payload.child_id) : undefined,
        child_name: payload.child_name ? String(payload.child_name) : undefined,
        reply_token: newToken(),
        last_message_at: new Date().toISOString(),
        last_message_preview: clip(message),
        last_direction: 'outbound',
        message_count: 0,
        unread_for_staff: false,
      });
    }

    const subject = String(payload.subject || thread.subject || 'A message from the DEGCA team').slice(0, 160);
    const isPenPal = thread.category === 'penpal';
    const link = isPenPal ? APP_URL + '/penpal' : replyUrl(thread.reply_token);

    const delivery = await emailContact(base44, {
      to: thread.contact_email,
      name: thread.contact_name,
      subject,
      message,
      replyLink: link,
      replyLabel: isPenPal ? 'Open my PenPal portal' : 'Write back',
      intro: isPenPal && thread.child_name ? 'A note about ' + thread.child_name + ':' : '',
    });

    await base44.asServiceRole.entities.InboxMessage.create({
      thread_id: thread.id,
      contact_email: thread.contact_email,
      direction: 'outbound',
      channel: 'email',
      author_name: user.full_name || user.email,
      author_email: user.email,
      subject,
      body: message,
      email_delivery: delivery.status,
      delivery_note: delivery.note || undefined,
    });

    await base44.asServiceRole.entities.InboxThread.update(thread.id, {
      subject,
      status: 'waiting',
      last_message_at: new Date().toISOString(),
      last_message_preview: clip(message),
      last_direction: 'outbound',
      message_count: (thread.message_count || 0) + 1,
      unread_for_staff: false,
      assigned_to: thread.assigned_to || user.full_name || user.email,
    });

    return Response.json({
      ok: true,
      thread_id: thread.id,
      email_status: delivery.status,
      delivery_note: delivery.note,
      reply_link: link,
    });
  } catch (error: any) {
    console.log('sendThreadReply error: ' + error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}