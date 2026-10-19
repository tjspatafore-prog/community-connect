import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const PROPERTY_ID = "559538764";

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);

    const user = await base44.auth.me();
    if (!user || (user.role !== 'admin' && user.role !== 'marketing')) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { accessToken } = await base44.asServiceRole.connectors.getConnection("google_analytics");
    if (!accessToken) {
      return Response.json({ error: 'Google Analytics not connected' }, { status: 503 });
    }

    const apiUrl = `https://analyticsdata.googleapis.com/v1beta/properties/${PROPERTY_ID}:runReport`;
    const headers = {
      "Authorization": `Bearer ${accessToken}`,
      "Content-Type": "application/json"
    };

    const [overview7d, overview30d, topPages, topSources, topCountries, topDevices, dailyTrend] = await Promise.all([
      fetch(apiUrl, {
        method: "POST",
        headers,
        body: JSON.stringify({
          dateRanges: [{ startDate: "7daysAgo", endDate: "today" }],
          metrics: [
            { name: "totalUsers" },
            { name: "newUsers" },
            { name: "sessions" },
            { name: "screenPageViews" },
            { name: "bounceRate" },
            { name: "averageSessionDuration" }
          ]
        })
      }).then(r => r.json()),

      fetch(apiUrl, {
        method: "POST",
        headers,
        body: JSON.stringify({
          dateRanges: [{ startDate: "30daysAgo", endDate: "today" }],
          metrics: [
            { name: "totalUsers" },
            { name: "newUsers" },
            { name: "sessions" },
            { name: "screenPageViews" }
          ]
        })
      }).then(r => r.json()),

      fetch(apiUrl, {
        method: "POST",
        headers,
        body: JSON.stringify({
          dateRanges: [{ startDate: "30daysAgo", endDate: "today" }],
          dimensions: [{ name: "pagePath" }, { name: "pageTitle" }],
          metrics: [{ name: "screenPageViews" }, { name: "totalUsers" }],
          orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
          limit: 15
        })
      }).then(r => r.json()),

      fetch(apiUrl, {
        method: "POST",
        headers,
        body: JSON.stringify({
          dateRanges: [{ startDate: "30daysAgo", endDate: "today" }],
          dimensions: [{ name: "sessionSource" }],
          metrics: [{ name: "sessions" }, { name: "totalUsers" }],
          orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
          limit: 10
        })
      }).then(r => r.json()),

      fetch(apiUrl, {
        method: "POST",
        headers,
        body: JSON.stringify({
          dateRanges: [{ startDate: "30daysAgo", endDate: "today" }],
          dimensions: [{ name: "country" }],
          metrics: [{ name: "totalUsers" }, { name: "sessions" }],
          orderBys: [{ metric: { metricName: "totalUsers" }, desc: true }],
          limit: 10
        })
      }).then(r => r.json()),

      fetch(apiUrl, {
        method: "POST",
        headers,
        body: JSON.stringify({
          dateRanges: [{ startDate: "30daysAgo", endDate: "today" }],
          dimensions: [{ name: "deviceCategory" }],
          metrics: [{ name: "totalUsers" }, { name: "sessions" }],
          orderBys: [{ metric: { metricName: "totalUsers" }, desc: true }],
          limit: 10
        })
      }).then(r => r.json()),

      fetch(apiUrl, {
        method: "POST",
        headers,
        body: JSON.stringify({
          dateRanges: [{ startDate: "30daysAgo", endDate: "today" }],
          dimensions: [{ name: "date" }],
          metrics: [{ name: "totalUsers" }, { name: "sessions" }, { name: "screenPageViews" }],
          orderBys: [{ dimension: { dimensionName: "date" }, desc: false }],
          limit: 31
        })
      }).then(r => r.json())
    ]);

    const num = (v) => v ? parseFloat(v) : 0;

    const getMetric = (report, idx) => {
      if (!report?.rows?.[0]?.metricValues) return 0;
      return num(report.rows[0].metricValues[idx]?.value);
    };

    const getRows = (report) => {
      if (!report?.rows) return [];
      return report.rows.map(row => ({
        dimensions: (row.dimensionValues || []).map(d => d.value || ""),
        metrics: (row.metricValues || []).map(m => num(m.value))
      }));
    };

    const trend = getRows(dailyTrend).map(r => ({
      date: r.dimensions[0] ? `${r.dimensions[0].slice(0,4)}-${r.dimensions[0].slice(4,6)}-${r.dimensions[0].slice(6,8)}` : "",
      users: r.metrics[0],
      sessions: r.metrics[1],
      pageviews: r.metrics[2]
    }));

    return Response.json({
      overview_7d: {
        users: getMetric(overview7d, 0),
        new_users: getMetric(overview7d, 1),
        sessions: getMetric(overview7d, 2),
        pageviews: getMetric(overview7d, 3),
        bounce_rate: getMetric(overview7d, 4),
        avg_session_duration: getMetric(overview7d, 5)
      },
      overview_30d: {
        users: getMetric(overview30d, 0),
        new_users: getMetric(overview30d, 1),
        sessions: getMetric(overview30d, 2),
        pageviews: getMetric(overview30d, 3)
      },
      top_pages: getRows(topPages).map(r => ({
        path: r.dimensions[0],
        title: r.dimensions[1],
        views: r.metrics[0],
        users: r.metrics[1]
      })),
      top_sources: getRows(topSources).map(r => ({
        source: r.dimensions[0],
        sessions: r.metrics[0],
        users: r.metrics[1]
      })),
      top_countries: getRows(topCountries).map(r => ({
        country: r.dimensions[0] || "(unknown)",
        users: r.metrics[0],
        sessions: r.metrics[1]
      })),
      top_devices: getRows(topDevices).map(r => ({
        device: r.dimensions[0] || "(unknown)",
        users: r.metrics[0],
        sessions: r.metrics[1]
      })),
      daily_trend: trend,
      generated_at: new Date().toISOString()
    });
  } catch (error) {
    console.log('getGoogleAnalytics error: ' + error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}