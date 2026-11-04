import { createClientFromRequest } from 'npm:@base44/sdk@0.8.53';
import { adminEmails, esc, shell, APP_URL } from '../../shared/inbox.ts';

// Admin / scheduled: one digest email listing conversations that have been
// waiting on a reply for three days or more.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Admins only' }, { status: 403 });

    const cutoff = Date.now() - 3 * 86400000;
    const page = await base44.asServiceRole.entities.InboxThread.filter(
      { unread_for_staff: true },
      { sort: 'last_message_at', limit: 200 }
    );
    const rows = ((page && page.items) || []).filter((t: any) => {
      if (t.status === 'closed') return false;
      const at = new Date(t.last_message_at || 0).getTime();
      return at > 0 && at < cutoff;
    });

    if (rows.length === 0) return Response.json({ ok: true, overdue: 0, emailed: 0 });

    const items = rows.slice(0, 25).map((t: any) => {
      const waited = Math.max(1, Math.floor((Date.now() - new Date(t.last_message_at).getTime()) / 86400000));
      const who = esc(t.contact_name) + (t.child_name ? ' · about ' + esc(t.child_name) : '');
      return '<li style="margin:0 0 12px;font-size:14px;line-height:1.5;"><strong>' + who + '</strong><br/>' +
        '<span style="color:#7a6352;font-size:13px;">' + esc(t.category || 'message') + ' · ' + esc(t.subject || '') + ' · waiting ' + waited + ' days</span></li>';
    }).join('');

    const inner =
      '<p style="margin:0 0 14px;font-size:15px;">These conversations are still waiting on a reply from our team:</p>' +
      '<ul style="margin:0;padding-left:18px;">' + items + '</ul>' +
      (rows.length > 25 ? '<p style="margin:14px 0 0;font-size:13px;color:#7a6352;">…and ' + (rows.length - 25) + ' more in the inbox.</p>' : '');

    const html = shell(
      rows.length + (rows.length === 1 ? ' conversation is' : ' conversations are') + ' waiting on a reply',
      inner,
      'Open the inbox',
      APP_URL + '/admin'
    );

    const admins = await adminEmails(base44);
    let emailed = 0;
    for (const to of admins) {
      try {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to,
          subject: rows.length + ' conversation' + (rows.length === 1 ? '' : 's') + ' waiting 3+ days — DEGCA inbox',
          html,
          category: 'transactional',
        });
        emailed += 1;
      } catch (e) {
        // A failed reminder must never break the others.
      }
    }

    return Response.json({ ok: true, overdue: rows.length, emailed });
  } catch (error: any) {
    console.log('remindOverdueThreads error: ' + error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}