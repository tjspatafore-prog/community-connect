import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    // Only administrators (or the automated newsletter workflow) may send to subscribers.
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }
    const { newsletter_id } = await req.json();
    if (!newsletter_id) {
      return Response.json({ error: 'newsletter_id is required' }, { status: 400 });
    }

    const newsletter = await base44.asServiceRole.entities.Newsletter.get(newsletter_id);
    if (!newsletter) {
      return Response.json({ error: 'Newsletter not found' }, { status: 404 });
    }
    if (newsletter.status === 'sent') {
      console.log('Newsletter ' + newsletter_id + ' already sent — skipping.');
      return Response.json({ skipped: true, reason: 'already_sent' });
    }

    const leads = await base44.asServiceRole.entities.Lead.filter({ topic: 'newsletter' }, '-created_date', 5000);
    const seen = new Set();
    const recipients = [];
    for (const lead of leads) {
      const email = (lead.email || '').trim().toLowerCase();
      if (email && !seen.has(email)) {
        seen.add(email);
        recipients.push({ email, name: (lead.name || '').trim() });
      }
    }

    const safeTitle = (newsletter.title || 'DEGCA Newsletter').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const safeUrl = (newsletter.file_url || '').replace(/"/g, '&quot;');
    const buttonHtml = '<p style="margin: 28px 0;">' +
      '<a href="' + safeUrl + '" target="_blank" rel="noopener" style="display: inline-block; background: #E67E22; color: #ffffff; padding: 14px 28px; border-radius: 9999px; text-decoration: none; font-weight: 600; font-family: \'Plus Jakarta Sans\', sans-serif;">Read the Newsletter</a>' +
      '</p>' +
      '<p style="font-size: 13px; color: #7a6a5a;">If the button above doesn\'t work, copy and paste this link into your browser:<br/><a href="' + safeUrl + '" style="color: #E67E22; word-break: break-all;">' + safeUrl + '</a></p>';
    const footerHtml = '<p style="margin-top: 32px; font-size: 13px; color: #7a6a5a;">David E. Gregory Christian Academy · Ghana</p>';

    let sentCount = 0;
    const failedEmails = [];
    const failureReasons = [];

    for (const recipient of recipients) {
      const email = recipient.email;
      const name = recipient.name;
      try {
        const greetingName = name || '';
        const nameInstruction = greetingName
          ? 'Address them by their first name (use "' + greetingName + '").'
          : "Since we only have their email and don't know their name yet, open warmly with something like \"Hey, I'm so glad to meet you!\" — friendly and welcoming, not generic.";

        const prompt = 'You are writing a warm, personal email on behalf of the David E. Gregory Christian Academy (DEGCA), a Christian school in Ghana serving vulnerable children through sponsorship, education, and care.\n\n' +
          'Write a short, heartfelt email body (3-4 short paragraphs, plain text — no HTML) to someone who subscribed to receive our monthly newsletter. Follow these rules exactly:\n\n' +
          '1. GREETING: ' + nameInstruction + '\n\n' +
          '2. THANK THEM for their interest in DEGCA and for choosing to stay connected with the children and the mission.\n\n' +
          '3. SHARE WAYS TO GET INVOLVED OR DONATE — mention briefly that they can sponsor a child, give a one-time or monthly gift, browse the gift catalog, join a volunteer trip, or pray with us. Keep it to 2-3 sentences, warm and inviting, not a sales pitch.\n\n' +
          '4. INSTRUCTIONS: Tell them that this month\'s newsletter is ready and they can click the link below to read it, and that they\'ll continue to receive monthly updates this way.\n\n' +
          'Keep the tone warm, sincere, and personal — like a friend writing to a friend. No bullet points, no headers, no sign-off (we add the signature). Plain text only. Keep it under 200 words.';

        let bodyText;
        try {
          const llmRes = await base44.asServiceRole.integrations.Core.InvokeLLM({
            prompt,
            model: 'claude-sonnet-5',
          });
          bodyText = typeof llmRes === 'string' ? llmRes : (llmRes?.response || llmRes?.text || JSON.stringify(llmRes));
        } catch (llmErr) {
          console.log('LLM generation failed for ' + email + ': ' + llmErr.message);
          const greeting = greetingName ? ('Dear ' + greetingName + ',') : "Hey, I'm so glad to meet you!";
          bodyText = greeting + '\n\nThank you for your interest in DEGCA and for choosing to stay connected with the children and the mission. There are many ways to get involved — sponsor a child, give a one-time or monthly gift, browse our gift catalog, join a volunteer trip, or pray with us.\n\nThis month\'s newsletter is ready — just click the link below to read it, and you\'ll continue to receive monthly updates this way.';
        }

        const escapedBody = bodyText
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .split(/\n\n+/)
          .map(function(p) { return '<p>' + p.replace(/\n/g, '<br/>') + '</p>'; })
          .join('\n  ');

        const htmlBody = '<div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto; color: #3a2a1a;">\n  ' +
          escapedBody + '\n  ' +
          buttonHtml + '\n  ' +
          '<p>With gratitude,<br/>The DEGCA Team</p>\n  ' +
          footerHtml + '\n</div>';

        await base44.asServiceRole.integrations.Core.SendEmail({
          to: email,
          subject: newsletter.title,
          html: htmlBody,
        });
        sentCount++;
      } catch (err) {
        console.log('Failed to send newsletter to ' + email + ': ' + err.message);
        failedEmails.push(email);
        failureReasons.push({ email: email, error: err.message });
      }
    }

    const finalStatus = recipients.length > 0 && sentCount === 0 ? 'failed' : 'sent';
    await base44.asServiceRole.entities.Newsletter.update(newsletter_id, {
      status: finalStatus,
      sent_date: new Date().toISOString(),
      recipient_count: sentCount,
    });

    console.log('Newsletter ' + newsletter_id + ' sent to ' + sentCount + '/' + recipients.length + ' subscribers. Failed: ' + failedEmails.join(', '));

    return Response.json({ success: true, recipient_count: sentCount, total_subscribers: recipients.length, failed: failedEmails, failure_reasons: failureReasons });
  } catch (error) {
    console.log('sendNewsletterEmail error: ' + error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}