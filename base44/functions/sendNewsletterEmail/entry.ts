import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const { newsletter_id } = await req.json();
    if (!newsletter_id) {
      return Response.json({ error: 'newsletter_id is required' }, { status: 400 });
    }

    const newsletter = await base44.asServiceRole.entities.Newsletter.get(newsletter_id);
    if (!newsletter) {
      return Response.json({ error: 'Newsletter not found' }, { status: 404 });
    }
    if (newsletter.status === 'sent') {
      console.log(`Newsletter ${newsletter_id} already sent — skipping.`);
      return Response.json({ skipped: true, reason: 'already_sent' });
    }

    const leads = await base44.asServiceRole.entities.Lead.filter({ topic: 'newsletter' }, '-created_date', 5000);
    const seen = new Set();
    const emails = [];
    for (const lead of leads) {
      const email = (lead.email || '').trim().toLowerCase();
      if (email && !seen.has(email)) {
        seen.add(email);
        emails.push(email);
      }
    }

    let sentCount = 0;
    const failedEmails = [];
    const safeTitle = (newsletter.title || 'DEGCA Newsletter').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const safeUrl = (newsletter.file_url || '').replace(/"/g, '&quot;');
    const htmlBody = `<div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto; color: #3a2a1a;">
  <p>Dear Friend,</p>
  <p>Here is the latest <strong>${safeTitle}</strong> from DEGCA — the David E. Gregory Christian Academy.</p>
  <p style="margin: 24px 0;">
    <a href="${safeUrl}" target="_blank" rel="noopener" style="display: inline-block; background: #E67E22; color: #ffffff; padding: 14px 28px; border-radius: 9999px; text-decoration: none; font-weight: 600; font-family: 'Plus Jakarta Sans', sans-serif;">Read the Newsletter</a>
  </p>
  <p style="font-size: 13px; color: #7a6a5a;">If the button above doesn't work, copy and paste this link into your browser:<br/><a href="${safeUrl}" style="color: #E67E22; word-break: break-all;">${safeUrl}</a></p>
  <p>Thank you for being part of the DEGCA family!</p>
  <p style="margin-top: 32px; font-size: 13px; color: #7a6a5a;">David E. Gregory Christian Academy · Ghana</p>
</div>`;
    for (const email of emails) {
      try {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: email,
          subject: newsletter.title,
          html: htmlBody,
        });
        sentCount++;
      } catch (err) {
        console.log(`Failed to send newsletter to ${email}: ${err.message}`);
        failedEmails.push(email);
      }
    }

    const finalStatus = emails.length > 0 && sentCount === 0 ? 'failed' : 'sent';
    await base44.asServiceRole.entities.Newsletter.update(newsletter_id, {
      status: finalStatus,
      sent_date: new Date().toISOString(),
      recipient_count: sentCount,
    });

    console.log(`Newsletter ${newsletter_id} sent to ${sentCount}/${emails.length} subscribers. Failed: ${failedEmails.join(', ')}`);

    return Response.json({ success: true, recipient_count: sentCount, total_subscribers: emails.length, failed: failedEmails });
  } catch (error) {
    console.log(`sendNewsletterEmail error: ${error.message}`);
    return Response.json({ error: error.message }, { status: 500 });
  }
}