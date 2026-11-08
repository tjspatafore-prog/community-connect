import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Safeguarding check, run on demand by an administrator.
// It verifies the public (no-login) surfaces and reports how much sensitive data
// is held and how old it is. It never returns names, emails, addresses or child
// identifiers — only counts and pass/review notes.

const INVENTORY = [
  { name: 'Child', label: 'Child profiles', sensitive: 'Names, photos, birthdays' },
  { name: 'ChildUpdate', label: 'Child updates', sensitive: 'Letters to sponsors, prayer needs' },
  { name: 'Donation', label: 'Donation records', sensitive: 'Donor identity and giving history' },
  { name: 'DonorProfile', label: 'Donor profiles', sensitive: 'Postal addresses and phone numbers' },
  { name: 'Sponsorship', label: 'Sponsorships', sensitive: 'Sponsor identity and child match' },
  { name: 'Letter', label: 'Sponsor letters', sensitive: 'Correspondence with a child' },
  { name: 'InboxThread', label: 'Conversations', sensitive: 'Contact identity and message history' },
  { name: 'InboxMessage', label: 'Messages', sensitive: 'Message bodies, including PenPal letters' },
  { name: 'PenPalMatch', label: 'PenPal matches', sensitive: 'Adult-to-child pairings' },
  { name: 'VolunteerSignup', label: 'Volunteer sign-ups', sensitive: 'Volunteer contact details' },
  { name: 'PrayerRequest', label: 'Prayer requests', sensitive: 'Personal requests (public by design)' },
  { name: 'Lead', label: 'Leads', sensitive: 'Enquirer contact details' },
  { name: 'PageView', label: 'Analytics events', sensitive: 'Anonymous browsing behaviour' },
];

async function countOf(base44: any, name: string): Promise<number | null> {
  try {
    return Number(await base44.asServiceRole.entities[name].count({})) || 0;
  } catch (e) {
    return null;
  }
}

async function callEndpoint(url: string, init?: RequestInit) {
  const res = await fetch(url, init);
  const text = await res.text();
  return { status: res.status, text };
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Admins only' }, { status: 403 });

    const findings: any[] = [];

    // 1. Public impact totals must never contain contact details.
    // 2. An unknown reply code must not reveal a conversation.
    // 3. The sitemap must only list public pages.
    // The platform sets this header for every invocation. Only fixed public
    // paths are requested against it.
    const origin = req.headers.get('x-base44-app-url') || '';

    if (!origin) {
      findings.push({
        id: 'endpoints-skipped',
        title: 'Public endpoint checks could not run',
        status: 'review',
        detail: 'The app URL was not available to the check. Re-run from the admin dashboard on the live app.',
      });
    } else {
      try {
        const impact = await callEndpoint(`${origin}/functions/getPublicImpact`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: '{}',
        });
        const leak = impact.text.includes('@') || /"donor|"address|"phone/i.test(impact.text);
        findings.push({
          id: 'public-impact',
          title: 'Public impact totals carry no personal data',
          status: impact.status < 400 && !leak ? 'pass' : 'fail',
          detail:
            impact.status >= 400
              ? `The public impact endpoint answered ${impact.status}.`
              : leak
              ? 'The response mentions a field that looks personal (email, donor, address or phone).'
              : `Answered ${impact.status} with totals only.`,
        });
      } catch (e: any) {
        findings.push({
          id: 'public-impact',
          title: 'Public impact totals carry no personal data',
          status: 'review',
          detail: 'The endpoint could not be reached from the server: ' + (e?.message || 'unknown error'),
        });
      }

      try {
        const probe = await callEndpoint(`${origin}/functions/getPublicThread`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: crypto.randomUUID() }),
        });
        const revealed = probe.status < 400 && /"(body|messages|subject)"/i.test(probe.text);
        findings.push({
          id: 'reply-token',
          title: 'An unknown reply code reveals nothing',
          status: revealed ? 'fail' : 'pass',
          detail: revealed
            ? 'A made-up code returned conversation content.'
            : `A made-up code answered ${probe.status} without conversation content.`,
        });
      } catch (e: any) {
        findings.push({
          id: 'reply-token',
          title: 'An unknown reply code reveals nothing',
          status: 'review',
          detail: 'Could not probe the reply link: ' + (e?.message || 'unknown error'),
        });
      }

      try {
        const sitemap = await callEndpoint(`${origin}/functions/seoSitemap`, { method: 'GET' });
        const privatePaths = ['/admin', '/portal', '/team', '/penpal'].filter((p) =>
          sitemap.text.includes(p)
        );
        findings.push({
          id: 'sitemap',
          title: 'The sitemap lists public pages only',
          status: sitemap.status >= 400 ? 'review' : privatePaths.length ? 'fail' : 'pass',
          detail:
            sitemap.status >= 400
              ? `The sitemap answered ${sitemap.status}.`
              : privatePaths.length
              ? 'Signed-in pages appear in the sitemap: ' + privatePaths.join(', ')
              : 'No signed-in routes are listed.',
        });
      } catch (e: any) {
        findings.push({
          id: 'sitemap',
          title: 'The sitemap lists public pages only',
          status: 'review',
          detail: 'The sitemap could not be read: ' + (e?.message || 'unknown error'),
        });
      }
    }

    // 4. Child updates are readable by anyone today, including prayer needs.
    //    Tightening this needs a sponsor link on each update, so it is reported
    //    rather than changed silently.
    const publicUpdates = await base44.asServiceRole.entities.ChildUpdate
      .filter({}, { limit: 500 })
      .then((res: any) => (Array.isArray(res) ? res : (res && res.items) || []))
      .catch(() => []);
    const withPrayer = publicUpdates.filter((u: any) => String(u.prayer_request || '').trim()).length;
    findings.push({
      id: 'child-update-visibility',
      title: 'Child updates are visible to anyone with the link',
      status: withPrayer > 0 ? 'review' : 'pass',
      detail: withPrayer
        ? `${withPrayer} update${withPrayer === 1 ? '' : 's'} include a prayer need or letter that anyone can read. Restricting this needs a sponsor link on each update first.`
        : 'No updates currently carry a prayer need.',
    });

    const oldViews = await base44.asServiceRole.entities.PageView
      .count({ created_date: { $lt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 395).toISOString() } })
      .catch(() => 0);
    const oldThreads = await base44.asServiceRole.entities.InboxThread
      .count({
        status: 'closed',
        last_message_at: { $lt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 730).toISOString() },
      })
      .catch(() => 0);
    findings.push({
      id: 'retention',
      title: 'Old records are being cleared',
      status: Number(oldViews) + Number(oldThreads) === 0 ? 'pass' : 'review',
      detail: `${Number(oldViews) || 0} page views older than 13 months and ${
        Number(oldThreads) || 0
      } conversations closed over 24 months ago are still stored.`,
    });

    const inventory = [];
    for (const item of INVENTORY) {
      inventory.push({ ...item, records: await countOf(base44, item.name) });
    }

    const counts = {
      pass: findings.filter((f) => f.status === 'pass').length,
      review: findings.filter((f) => f.status === 'review').length,
      fail: findings.filter((f) => f.status === 'fail').length,
    };

    return Response.json({
      checked_at: new Date().toISOString(),
      counts,
      findings,
      inventory,
    });
  } catch (error: any) {
    console.log('runSafeguardingAudit error: ' + (error?.message || String(error)));
    return Response.json({ error: error?.message || 'Audit failed' }, { status: 500 });
  }
}