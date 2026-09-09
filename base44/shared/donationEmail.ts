// Shared email logic for donation confirmations.
// Fetches editable header/footer from SiteContent, generates a personalized
// body via the Anthropic Claude API, and sends a branded HTML + plain-text email.

interface EmailContent {
  headerText: string;
  footerText: string;
  portalText: string;
  logoUrl: string;
  subject: string;
}

interface DonationData {
  md: any;
  amount: number;
  isMonthly: boolean;
  session: any;
}

const DEFAULTS = {
  headerText: "Thank you for your generosity to the David E. Gregory Christian Academy. Your gift is helping children in Ghana discover and maximize their God-given potential.",
  footerText: "With gratitude,\nThe DEGCA Team\n\nDavid E. Gregory Christian Academy\nAgona Nsaba, Ghana\nhello@degca.org",
  portalText: "As a sponsor, you can stay connected with your child through our Sponsor Portal — view updates, write letters, and track their progress. Create your free account using the email you donated with:",
  logoUrl: "",
};

const SUBJECT_DEFAULTS: Record<string, string> = {
  sponsorship: "You're sponsoring a child at DEGCA — thank you!",
  donation: "Thank you for your gift to DEGCA",
  campaign: "Thank you for supporting our campaign!",
  gift: "Thank you for your gift from the DEGCA catalog!",
};

async function fetchEmailContent(base44: any, type: string): Promise<EmailContent> {
  try {
    const contents = await base44.asServiceRole.entities.SiteContent.list("-created_date", 500);
    const map: Record<string, string> = {};
    contents.forEach((c: any) => { if (c.key) map[c.key] = c.value; });
    return {
      headerText: map["email.header.text"] || DEFAULTS.headerText,
      footerText: map["email.footer.text"] || DEFAULTS.footerText,
      portalText: map["email.sponsor.portal_text"] || DEFAULTS.portalText,
      logoUrl: map["brand.logo"] || DEFAULTS.logoUrl,
      subject: map[`email.subject.${type}`] || SUBJECT_DEFAULTS[type] || SUBJECT_DEFAULTS.donation,
    };
  } catch (e) {
    console.error("Failed to fetch email content:", e);
    return {
      ...DEFAULTS,
      subject: SUBJECT_DEFAULTS[type] || SUBJECT_DEFAULTS.donation,
    };
  }
}

function buildDonationDescription(md: any, amount: number, isMonthly: boolean, childData: any, campaignData: any, giftData: any): string {
  const donorName = md.donor_name || "a friend";
  const freq = isMonthly ? "monthly" : "one-time";

  if (md.type === "sponsorship" && childData) {
    return `${donorName} became a monthly sponsor for ${childData.name}, a ${childData.age || "young"}-year-old ${childData.gender ? childData.gender.toLowerCase() : "child"} in ${childData.location || "Ghana"} who dreams of becoming ${childData.dream || "something wonderful"}. Their sponsorship of $${amount}/month provides meals, education, healthcare, and spiritual formation.`;
  }
  if (md.type === "campaign" && campaignData) {
    return `${donorName} contributed $${amount} to the "${campaignData.title}" campaign — ${campaignData.description || "a community fundraising effort for DEGCA"}.`;
  }
  if (md.type === "gift" && giftData) {
    let desc = `${donorName} purchased ${giftData.title || "a gift"} from the DEGCA gift catalog — ${giftData.description || "a tangible gift that helps children in Ghana"}.`;
    if (md.honor === "true" && md.honor_name) {
      desc += ` This gift was given in honor of ${md.honor_name}${md.honor_occasion ? ` for ${md.honor_occasion}` : ""}.`;
    }
    return desc;
  }
  return `${donorName} gave a ${freq} gift of $${amount} to support the children of DEGCA.`;
}

async function generateEmailBody(secrets: any, donorName: string, donationDescription: string): Promise<string | null> {
  const apiKey = secrets.get("ANTHROPIC_API_KEY");
  if (!apiKey) {
    console.log("ANTHROPIC_API_KEY not set — using fallback email body");
    return null;
  }

  const systemPrompt = "You are writing a personalized thank-you email body for a donation to the David E. Gregory Christian Academy (DEGCA), a Christian school in Agona Nsaba, Ghana that helps children discover and maximize their God-given potential. Write in a warm, personal, inspiring tone with a gentle Christian perspective. Write 2-3 paragraphs. Do not include greetings (like 'Dear...') or sign-offs (like 'With gratitude') — those are handled separately. Do not use markdown, HTML, or special formatting. Write plain text only.";

  const userPrompt = `Write a thank-you email body for ${donorName} who just ${donationDescription} Make it feel personal and specific to their gift. Reference the specific impact their gift will have on the children.`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-sonnet-5",
        max_tokens: 600,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
      }),
    });

    if (!response.ok) {
      console.error("Claude API error:", response.status, await response.text());
      return null;
    }

    const data = await response.json();
    return data.content?.[0]?.text || null;
  } catch (e) {
    console.error("Claude API failed:", e);
    return null;
  }
}

function buildFallbackBody(donationDescription: string): string {
  const capDesc = donationDescription.charAt(0).toUpperCase() + donationDescription.slice(1);
  return `Your generosity is making a real difference in the lives of children at DEGCA. ${capDesc}.\n\nBecause of friends like you, children in Ghana are receiving meals, education, healthcare, and the love of Jesus. Thank you for being part of this mission.\n\nWe are so grateful for your support and the hope it brings to these precious children.`;
}

function escapeHtml(text: string): string {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function buildHtmlEmail(headerText: string, bodyText: string, portalText: string, portalLink: string, footerText: string, logoUrl: string): string {
  const headerHtml = headerText.split("\n").map(l => l.trim() ? `<p style="margin:0 0 8px;">${escapeHtml(l)}</p>` : "").join("");
  const bodyHtml = bodyText.split("\n").map(l => l.trim() ? `<p style="margin:0 0 14px;line-height:1.7;">${escapeHtml(l)}</p>` : "").join("");
  const footerHtml = footerText.split("\n").map(l => l.trim() ? `<p style="margin:0 0 6px;">${escapeHtml(l)}</p>` : "").join("");
  const portalHtml = portalText ? `
    <div style="background:#fdf6ef;border-radius:12px;padding:20px;margin:24px 0;text-align:center;">
      <p style="margin:0 0 14px;color:#8b4513;font-size:15px;line-height:1.6;">${escapeHtml(portalText)}</p>
      <a href="${escapeHtml(portalLink)}" style="display:inline-block;background:#e67e22;color:#fff;padding:12px 28px;border-radius:30px;text-decoration:none;font-weight:600;font-size:15px;">Create Your Portal Account</a>
    </div>` : "";
  const logoHtml = logoUrl ? `<div style="text-align:center;margin-bottom:24px;"><img src="${escapeHtml(logoUrl)}" style="max-width:140px;" /></div>` : "";

  return `<!DOCTYPE html>
<html><body style="margin:0;padding:0;background:#f9f6f1;">
  <div style="max-width:560px;margin:0 auto;padding:32px 24px;font-family:Georgia,serif;color:#3d2b1f;">
    ${logoHtml}
    <div style="font-size:15px;line-height:1.6;color:#6b5b4f;border-left:3px solid #e67e22;padding-left:16px;margin-bottom:24px;">
      ${headerHtml}
    </div>
    <div style="font-size:16px;line-height:1.7;color:#3d2b1f;">
      ${bodyHtml}
    </div>
    ${portalHtml}
    <hr style="border:none;border-top:1px solid #e8ddd0;margin:28px 0;" />
    <div style="font-size:13px;line-height:1.6;color:#8a7868;">
      ${footerHtml}
    </div>
  </div>
</body></html>`;
}

export async function sendDonationConfirmationEmail(base44: any, secrets: any, data: DonationData): Promise<void> {
  const { md, amount, isMonthly, session } = data;
  const donorEmail = md.donor_email || session.customer_details?.email || "";
  const donorName = md.donor_name || "Friend";
  if (!donorEmail) return;

  // Fetch editable email content from SiteContent
  const emailContent = await fetchEmailContent(base44, md.type || "donation");

  // Fetch child/campaign/gift data for personalization
  let childData = null, campaignData = null, giftData = null;
  if (md.child_id) {
    try { childData = await base44.asServiceRole.entities.Child.get(md.child_id); } catch (e) {}
  }
  if (md.campaign_id) {
    try { campaignData = await base44.asServiceRole.entities.Campaign.get(md.campaign_id); } catch (e) {}
  }
  if (md.gift_id) {
    try { giftData = await base44.asServiceRole.entities.Gift.get(md.gift_id); } catch (e) {}
  }

  // Build donation description for Claude
  const donationDescription = buildDonationDescription(md, amount, isMonthly, childData, campaignData, giftData);

  // Generate personalized email body via Claude API
  let emailBody = await generateEmailBody(secrets, donorName, donationDescription);
  if (!emailBody) {
    emailBody = buildFallbackBody(donationDescription);
  }

  // Determine origin for portal registration link
  let origin = "https://degca.base44.app";
  try { origin = new URL(session.success_url || "").origin; } catch {}
  const portalLink = `${origin}/register`;
  const isSponsorship = md.type === "sponsorship";

  // Assemble plain text email
  const textParts: string[] = [emailContent.headerText, "", emailBody];
  if (isSponsorship) {
    textParts.push("", emailContent.portalText, portalLink);
  }
  textParts.push("", emailContent.footerText);
  const fullText = textParts.join("\n");

  // Assemble HTML email
  const html = buildHtmlEmail(
    emailContent.headerText,
    emailBody,
    isSponsorship ? emailContent.portalText : "",
    portalLink,
    emailContent.footerText,
    emailContent.logoUrl,
  );

  // Send email
  try {
    await base44.asServiceRole.integrations.Core.SendEmail({
      to: donorEmail,
      subject: emailContent.subject,
      body: fullText,
      html,
    });
    console.log(`Donation email sent to ${donorEmail} for ${md.type || "donation"}`);
  } catch (e) {
    console.error("Confirmation email failed:", e);
  }
}