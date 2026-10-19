import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);

    let user;
    try { user = await base44.auth.me(); } catch (e) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (user?.role !== 'admin' && user?.role !== 'marketing') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
    const weekStart = new Date(now.getTime() - 7 * 86400000).toISOString();
    const monthStart = new Date(now.getTime() - 30 * 86400000).toISOString();
    const s = base44.asServiceRole;

    const [
      pageViewsToday, pageViewsWeek, pageViewsMonth,
      topPages, topReferrers, deviceBreakdown,
      donationsByType, donationsCountWeek,
      activeSponsorships, newSponsorshipsMonth,
      newsletterSubs, newNewsletterMonth,
      volunteerSignups, newVolunteersMonth,
      approvedPrayers, pendingPrayers,
      campaignPerf, snapshotTrend
    ] = await Promise.all([
      s.entities.PageView.count({ created_date: { $gte: todayStart } }),
      s.entities.PageView.count({ created_date: { $gte: weekStart } }),
      s.entities.PageView.count({ created_date: { $gte: monthStart } }),
      s.entities.PageView.aggregate({ groupBy: 'path', query: { created_date: { $gte: monthStart } }, sort: '-count', limit: 25 }),
      s.entities.PageView.aggregate({ groupBy: 'referrer', query: { created_date: { $gte: monthStart }, referrer: { $ne: '' } }, sort: '-count', limit: 10 }),
      s.entities.PageView.aggregate({ groupBy: 'device_type', query: { created_date: { $gte: weekStart } }, sort: '-count' }),
      s.entities.Donation.aggregate({ groupBy: 'type', query: { created_date: { $gte: monthStart } }, sum: 'amount', count: true, sort: '-sum_amount' }),
      s.entities.Donation.count({ created_date: { $gte: weekStart } }),
      s.entities.Sponsorship.count({ status: 'active' }),
      s.entities.Sponsorship.count({ started_date: { $gte: monthStart } }),
      s.entities.Lead.count({ topic: 'newsletter' }),
      s.entities.Lead.count({ topic: 'newsletter', created_date: { $gte: monthStart } }),
      s.entities.VolunteerSignup.count({}),
      s.entities.VolunteerSignup.count({ signed_up_date: { $gte: monthStart } }),
      s.entities.PrayerRequest.count({ status: 'approved' }),
      s.entities.PrayerRequest.count({ status: 'pending' }),
      s.entities.Campaign.aggregate({ groupBy: 'status', sum: 'raised_amount', count: true }),
      s.entities.AnalyticsSnapshot.aggregate({
        dateBucket: { field: 'snapshot_date', unit: 'day' },
        sum: ['page_views', 'donations_amount', 'new_sponsorships', 'new_newsletter_signups', 'new_volunteer_signups'],
        sort: 'snapshot_date',
        limit: 30
      }),
    ]);

    // Group top pages into sections
    const topPagesRows = topPages.rows || [];
    const sections = { home: 0, children: 0, donate: 0, catalog: 0, campaigns: 0, blog: 0, gallery: 0, prayer: 0, volunteer: 0, about: 0, portal: 0, other: 0 };
    for (const row of topPagesRows) {
      const p = (row.path || '').toLowerCase();
      if (p === '/' || p === '') sections.home += row.count;
      else if (p.startsWith('/children')) sections.children += row.count;
      else if (p.startsWith('/donate') || p.startsWith('/give') || p.startsWith('/sponsor')) sections.donate += row.count;
      else if (p.startsWith('/catalog')) sections.catalog += row.count;
      else if (p.startsWith('/campaigns')) sections.campaigns += row.count;
      else if (p.startsWith('/blog')) sections.blog += row.count;
      else if (p.startsWith('/gallery')) sections.gallery += row.count;
      else if (p.startsWith('/prayer')) sections.prayer += row.count;
      else if (p.startsWith('/volunteer')) sections.volunteer += row.count;
      else if (p.startsWith('/about')) sections.about += row.count;
      else if (p.startsWith('/portal')) sections.portal += row.count;
      else sections.other += row.count;
    }

    const donationTotal = (donationsByType.rows || []).reduce((sum, r) => sum + (r.sum_amount || 0), 0);

    return Response.json({
      page_views: { today: pageViewsToday, this_week: pageViewsWeek, this_month: pageViewsMonth },
      top_pages: topPagesRows.slice(0, 15).map(r => ({ path: r.path, count: r.count })),
      top_referrers: (topReferrers.rows || []).filter(r => r.referrer).map(r => ({ referrer: r.referrer, count: r.count })),
      device_breakdown: (deviceBreakdown.rows || []).map(r => ({ device_type: r.device_type, count: r.count })),
      sections,
      donations: {
        by_type: (donationsByType.rows || []).map(r => ({ type: r.type, count: r.count, total: r.sum_amount })),
        total_amount: donationTotal,
        this_week_count: donationsCountWeek,
      },
      sponsorships: { active: activeSponsorships, new_this_month: newSponsorshipsMonth },
      newsletter: { total: newsletterSubs, new_this_month: newNewsletterMonth },
      volunteers: { total: volunteerSignups, new_this_month: newVolunteersMonth },
      prayers: { approved: approvedPrayers, pending: pendingPrayers },
      campaigns: (campaignPerf.rows || []).map(r => ({ status: r.status, count: r.count, raised: r.sum_raised_amount })),
      trends: {
        daily: (snapshotTrend.rows || []).map(r => ({
          date: r.snapshot_date,
          page_views: r.sum_page_views || 0,
          donations: r.sum_donations_amount || 0,
          new_sponsorships: r.sum_new_sponsorships || 0,
          new_signups: (r.sum_new_newsletter_signups || 0) + (r.sum_new_volunteer_signups || 0),
        })),
      },
      generated_at: now.toISOString(),
    });
  } catch (error) {
    console.log('getAnalytics error: ' + error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}