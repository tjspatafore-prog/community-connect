import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);

    let user;
    try { user = await base44.auth.me(); } catch (e) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const s = base44.asServiceRole;
    const now = new Date();
    const thirtyMinAgo = new Date(now.getTime() - 30 * 60 * 1000).toISOString();

    const [pageViews, uniqueVisitorsAgg, donations, newSponsorships, newNewsletter, newVolunteers] = await Promise.all([
      s.entities.PageView.count({ created_date: { $gte: thirtyMinAgo } }),
      s.entities.PageView.aggregate({ countDistinct: 'session_id', query: { created_date: { $gte: thirtyMinAgo } } }),
      s.entities.Donation.aggregate({ sum: 'amount', count: true, query: { created_date: { $gte: thirtyMinAgo } } }),
      s.entities.Sponsorship.count({ started_date: { $gte: thirtyMinAgo } }),
      s.entities.Lead.count({ topic: 'newsletter', created_date: { $gte: thirtyMinAgo } }),
      s.entities.VolunteerSignup.count({ signed_up_date: { $gte: thirtyMinAgo } }),
    ]);

    const donationRow = (donations.rows || [])[0] || {};
    const uvRow = (uniqueVisitorsAgg.rows || [])[0] || {};
    const uniqueVisitors = uvRow.countDistinct_session_id || uvRow.count || 0;

    await s.entities.AnalyticsSnapshot.create({
      snapshot_date: now.toISOString(),
      page_views: pageViews,
      unique_visitors: uniqueVisitors,
      donations_count: donationRow.count || 0,
      donations_amount: donationRow.sum_amount || 0,
      new_sponsorships: newSponsorships,
      new_newsletter_signups: newNewsletter,
      new_volunteer_signups: newVolunteers,
    });

    return Response.json({ success: true, snapshot_date: now.toISOString(), page_views: pageViews, unique_visitors: uniqueVisitors });
  } catch (error) {
    console.log('snapshotAnalytics error: ' + error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}