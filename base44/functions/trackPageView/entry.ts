import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json();
    const { path, referrer, session_id, utm_source, utm_medium, utm_campaign } = body;

    if (!path || !session_id) {
      return Response.json({ error: 'path and session_id are required' }, { status: 400 });
    }

    // Detect device type from user agent
    const userAgent = req.headers.get('user-agent') || '';
    let device_type = 'desktop';
    if (/Mobile|Android|iPhone/i.test(userAgent)) device_type = 'mobile';
    else if (/iPad|Tablet/i.test(userAgent)) device_type = 'tablet';

    await base44.asServiceRole.entities.PageView.create({
      path: String(path).slice(0, 500),
      referrer: String(referrer || '').slice(0, 500),
      session_id: String(session_id).slice(0, 100),
      device_type,
      utm_source: String(utm_source || '').slice(0, 200),
      utm_medium: String(utm_medium || '').slice(0, 200),
      utm_campaign: String(utm_campaign || '').slice(0, 200),
    });

    return Response.json({ tracked: true });
  } catch (error) {
    console.log('trackPageView error: ' + error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}