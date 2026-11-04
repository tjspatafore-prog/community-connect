import { createClientFromRequest } from 'npm:@base44/sdk@0.8.53';
import { categoryLabel } from '../../shared/inbox.ts';

// Public read for the private reply link: the long random token is the credential,
// so a missing or blank token is always rejected and only safe fields come back.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.json().catch(() => ({}));
    const token = String(payload.token || '').trim();
    if (!token || token.length < 20) {
      return Response.json({ error: 'This conversation link is not valid' }, { status: 400 });
    }

    const found = await base44.asServiceRole.entities.InboxThread.filter({ reply_token: token });
    const rows = Array.isArray(found) ? found : (found && found.items) || [];
    const thread = rows[0];
    if (!thread) {
      return Response.json({ error: 'This conversation link is no longer valid' }, { status: 404 });
    }

    const messages = await base44.asServiceRole.entities.InboxMessage.filter(
      { thread_id: thread.id },
      { sort: 'created_date', limit: 200 },
    );
    const list = Array.isArray(messages) ? messages : (messages && messages.items) || [];

    return Response.json({
      thread: {
        subject: thread.subject || '',
        category: thread.category || 'general',
        category_label: categoryLabel(thread.category),
        contact_name: thread.contact_name || '',
        status: thread.status || 'open',
        child_name: thread.child_name || '',
      },
      messages: list.map((m: any) => ({
        id: m.id,
        direction: m.direction === 'outbound' ? 'outbound' : 'inbound',
        author_name: m.direction === 'outbound' ? 'DEGCA Team' : (m.author_name || thread.contact_name || 'You'),
        body: m.body || '',
        created_date: m.created_date,
      })),
    });
  } catch (error: any) {
    console.log('getPublicThread error: ' + error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}