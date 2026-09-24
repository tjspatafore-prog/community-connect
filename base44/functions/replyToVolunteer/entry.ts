import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

export default async function(req: Request): Promise<Response> {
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

    const htmlBody = '<div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto; color: #3a2a1a;">' +
      '<p>Hi ' + (signup.name || 'there') + ',</p>' +
      message.split(/\n\n+/).map(function(p) { return '<p>' + p.replace(/\n/g, '<br/>') + '</p>'; }).join('') +
      '<p>With gratitude,<br/>The DEGCA Team</p>' +
      '<p style="margin-top: 32px; font-size: 13px; color: #7a6a5a;">David E. Gregory Christian Academy · Ghana</p>' +
      '</div>';

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: signup.email,
      subject: subject,
      html: htmlBody,
    });

    await base44.asServiceRole.entities.VolunteerSignup.update(signup_id, {
      responded_date: new Date().toISOString(),
    });

    return Response.json({ ok: true, sent_to: signup.email });
  } catch (error) {
    console.log('replyToVolunteer error: ' + error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}