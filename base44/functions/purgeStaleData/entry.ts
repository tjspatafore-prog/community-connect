import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { recordAuditEvent } from '../../shared/audit.ts';

// Retention sweep for data that is not needed long-term.
//
// Defaults (flagged as assumptions in the admin panel, not legal advice):
//   - anonymous page views: 13 months
//   - conversations closed for more than 24 months, with their messages
//
// Financial records (Donation, Sponsorship, DonorProfile, receipts) are never
// touched here — their retention period has to come from the accountant.

const PAGE_VIEW_MONTHS = 13;
const CLOSED_THREAD_MONTHS = 24;
const MAX_PER_RUN = 300;

function monthsAgo(months: number): string {
  const d = new Date();
  d.setMonth(d.getMonth() - months);
  return d.toISOString();
}

async function rowsOf(promise: Promise<any>): Promise<any[]> {
  const res = await promise;
  if (Array.isArray(res)) return res;
  return (res && (res as any).items) || [];
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Admins only' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const dryRun = body?.dry_run === true;

    const pageViewCutoff = monthsAgo(PAGE_VIEW_MONTHS);
    const threadCutoff = monthsAgo(CLOSED_THREAD_MONTHS);

    const stalePageViews = await base44.asServiceRole.entities.PageView
      .filter({ created_date: { $lt: pageViewCutoff } }, { limit: MAX_PER_RUN })
      .then(rowsOf)
      .catch(() => []);

    const staleThreads = await base44.asServiceRole.entities.InboxThread
      .filter({ status: 'closed', last_message_at: { $lt: threadCutoff } }, { limit: MAX_PER_RUN })
      .then(rowsOf)
      .catch(() => []);

    const threadIds = staleThreads.map((t: any) => t.id).filter(Boolean);
    let messageCount = 0;
    if (threadIds.length) {
      const messages = await base44.asServiceRole.entities.InboxMessage
        .filter({ thread_id: { $in: threadIds } }, { limit: 2000 })
        .then(rowsOf)
        .catch(() => []);
      messageCount = messages.length;
    }

    if (!dryRun) {
      if (stalePageViews.length) {
        await base44.asServiceRole.entities.PageView
          .deleteMany({ id: { $in: stalePageViews.map((p: any) => p.id) } })
          .catch(() => {});
      }
      if (threadIds.length) {
        await base44.asServiceRole.entities.InboxMessage
          .deleteMany({ thread_id: { $in: threadIds } })
          .catch(() => {});
        await base44.asServiceRole.entities.InboxThread
          .deleteMany({ id: { $in: threadIds } })
          .catch(() => {});
      }

      await recordAuditEvent(base44, {
        actor_email: user.email || '',
        actor_name: user.full_name || '',
        actor_role: user.role || 'admin',
        action: 'retention_sweep',
        category: 'data',
        target_type: 'retention',
        outcome: 'success',
        details: `${stalePageViews.length} page views, ${threadIds.length} closed conversations`,
      });
    }

    return Response.json({
      dry_run: dryRun,
      policy: {
        page_view_months: PAGE_VIEW_MONTHS,
        closed_thread_months: CLOSED_THREAD_MONTHS,
      },
      page_views: stalePageViews.length,
      threads: threadIds.length,
      messages: messageCount,
      financial_records_touched: 0,
    });
  } catch (error: any) {
    console.log('purgeStaleData error: ' + (error?.message || String(error)));
    return Response.json({ error: error?.message || 'Cleanup failed' }, { status: 500 });
  }
}