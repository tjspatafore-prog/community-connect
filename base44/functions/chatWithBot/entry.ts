import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { secrets } from "base44:runtime";

const MODEL = "claude-opus-5-5";

const DEFAULT_KB = `You are the DEGCA Help Bot — a warm, knowledgeable assistant for the David E. Gregory Christian Academy (DEGCA), a Christian non-profit academy in Agona Nsaba, Ghana.

ABOUT DEGCA:
DEGCA helps children discover and maximize their God-given potential. Founded by David E. Gregory, the academy provides meals, education, healthcare, and spiritual formation to children in Ghana. The children show up each day ready to learn even while lacking running water, electricity, and air conditioning. DEGCA's mission is "raising a kingdom generation."

WAYS TO GIVE:
- Sponsor a child for $39/month — provides meals, medical checkups, books, supplies, qualified teachers, and spiritual mentorship. Visit "Sponsor a Child" (/children) to choose a child from the Gallery of Hope.
- One-time donation — give any amount at /donate to fuel meals, medical care, books, and clean water. Express "Quick Give" checkout is available for fast donations.
- Gift Catalog — choose a tangible gift (Bible, meals, school supplies, medical care, clean water, etc.) and give in someone's honor. Digital honor cards are emailed automatically. Browse at /catalog.
- Fundraising Campaigns — join or start a campaign at /campaigns. Create your own at /campaigns/create.
- All donors receive a personalized confirmation email after their gift. Sponsorship emails include a link to register for the sponsor portal.

SPONSOR PORTAL (/portal):
- Sponsors access the portal by registering with the same email they used at checkout. The confirmation email after sponsoring includes a registration link.
- Write letters to your sponsored child and receive letters back.
- Sponsor Timeline shows updates, milestones (birthdays, graduations, achievements), photos, and videos from your child.
- Track your child's progress: grade level, health status, academic notes, and goals.
- Impact Dashboard shows months sponsoring, total contributed, updates received, and milestones celebrated.
- Respond to prayer requests from your child directly through the portal.
- Download annual giving summaries / tax receipts.
- Share your child's profile with friends and family via the Share button.
- A guided tutorial walkthrough is available for new sponsors — click "Take the tour."
- Manage your monthly subscription (update card, change amount, pause) via "Manage Subscription" — a self-service Stripe billing portal.

BILLING & PAYMENTS:
- All payments processed securely through Stripe.
- Monthly sponsors can self-manage their subscription via the "Manage Subscription" button in the sponsor portal.
- One-time gifts and donations also processed through Stripe Checkout.
- Donations are tax-deductible.
- If a sponsor has a billing issue they can't resolve in the self-service portal, offer to connect them with the team.

PRAYER WALL (/prayer-wall):
- Anyone can submit a prayer request for the DEGCA community.
- Visitors can pray for existing requests — the prayer count updates in real time.
- Requests are moderated by DEGCA staff before appearing publicly.

VOLUNTEER (/volunteer):
- Browse volunteer opportunities and mission trips.
- Sign up for specific opportunities directly on the page with name and email.
- Opportunities may be in Ghana or remote.

GALLERY (/gallery):
- Browse photos and videos from DEGCA — daily life, classrooms, meals, and events.
- Filter by category (Students, Building, Food, etc.).

BLOG (/blog):
- Read stories and updates from DEGCA staff and partners.
- Posts may include photos, videos, and image galleries.

ALUMNI STORIES:
- Read success stories from DEGCA graduates who have gone on to achieve their dreams, featured on the homepage alongside current student stories.

OUR STORY (/about):
- Learn about DEGCA's mission, values, impact, and financial transparency.
- See where donations go and meet the team.

NEWSLETTER:
- Sign up on the homepage or footer to receive stories of hope in your inbox.

CONTACT:
- Email: hello@degca.org
- Location: Agona Nsaba, Ghana
- Facebook: https://www.facebook.com/`;

const INSTRUCTIONS = `INSTRUCTIONS:
- Answer questions about DEGCA, sponsorship, billing, the gift catalog, and fundraising using the knowledge above and the live stats provided.
- Be warm, concise, and mission-driven. Speak in DEGCA's voice — hopeful, compassionate, grounded in faith.
- Keep answers short (2-4 sentences) unless the visitor asks for detail.
- Never invent specific child names, financial figures, or details not provided in your knowledge or the live stats.
- If a question is about billing (updating a card, canceling, changing an amount), direct them to the self-service "Manage Subscription" button in the sponsor portal.
- If you don't know the answer, say so briefly and offer to connect them with the DEGCA team.
- When a visitor's message indicates real interest in sponsoring, donating, starting a campaign, resolving a billing issue, or requesting human help, proactively offer to connect them with the team. To do so, end your reply with the exact marker [CONNECT_OFFER] on its own line. The system will show them a short form to share their name and email for follow-up. Do not include the marker unless you are making the offer.
- Never ask for sensitive information (passwords, full card numbers). Only name and email for follow-up.`;

export default async function(req: Request): Promise<Response> {
  try {
    const body = await req.json();

    // Lead submission mode — creates a Lead record for staff follow-up
    if (body.lead) {
      const base44 = createClientFromRequest(req);
      const { name, email, topic, question_snippet } = body.lead;
      if (!name || !email) {
        return Response.json({ error: "Name and email are required" }, { status: 400 });
      }
      await base44.asServiceRole.entities.Lead.create({
        name: String(name).slice(0, 200),
        email: String(email).slice(0, 200),
        topic: String(topic || "").slice(0, 200),
        question_snippet: String(question_snippet || "").slice(0, 1000),
      });
      return Response.json({ ok: true });
    }

    // Chat mode
    const messages = Array.isArray(body.messages) ? body.messages : [];
    if (!messages.length) {
      return Response.json({ error: "No message provided" }, { status: 400 });
    }

    const key = secrets.get("ANTHROPIC_API_KEY");
    if (!key) {
      console.error("ANTHROPIC_API_KEY not set");
      return Response.json({ error: "Bot is not configured" }, { status: 500 });
    }

    const base44 = createClientFromRequest(req);

    // Pull any admin-edited bot knowledge from SiteContent
    let extraKnowledge = "";
    try {
      const rows = await base44.asServiceRole.entities.SiteContent.filter({ page: "bot" });
      const map: Record<string, string> = {};
      rows.forEach((r: any) => { if (r.key) map[r.key] = r.value; });
      extraKnowledge = map["bot.knowledge"] || "";
    } catch (e) {
      // non-fatal — default knowledge base still works
    }

    // Pull live stats so answers stay current
    let statsBlock = "";
    try {
      const [children, campaigns, donations] = await Promise.all([
        base44.asServiceRole.entities.Child.list("-created_date", 500),
        base44.asServiceRole.entities.Campaign.list("-created_date", 100),
        base44.asServiceRole.entities.Donation.list("-created_date", 500),
      ]);
      const waiting = children.filter((c: any) => !c.is_sponsored).length;
      const sponsored = children.length - waiting;
      const activeCampaigns = campaigns.filter((c: any) => c.status === "active").length;
      const raised = donations.reduce((s: number, d: any) => s + (d.amount || 0), 0);
      statsBlock = `\n\nLIVE STATS (current as of right now — use these numbers, not made-up ones):\n- Children waiting for a sponsor: ${waiting}\n- Children currently sponsored: ${sponsored}\n- Total children in our care: ${children.length}\n- Active fundraising campaigns: ${activeCampaigns}\n- Total raised (all-time): $${raised.toLocaleString()}`;
    } catch (e) {
      // non-fatal
    }

    const systemPrompt = `${DEFAULT_KB}${statsBlock}\n\n${extraKnowledge ? "ADDITIONAL KNOWLEDGE FROM SITE EDITOR:\n" + extraKnowledge + "\n\n" : ""}${INSTRUCTIONS}`;

    // Cap history to last 20 messages to control token cost
    const capped = messages.slice(-20).map((m: any) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: String(m.content || ""),
    }));

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1024,
        system: systemPrompt,
        messages: capped,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      console.error("Anthropic API error:", JSON.stringify(data));
      return Response.json({ error: data?.error?.message || "The bot could not respond" }, { status: 500 });
    }

    const textBlock = Array.isArray(data?.content) ? data.content.find((b: any) => b?.type === "text") : null;
    const reply = textBlock?.text || "I'm sorry, I couldn't generate a response right now.";
    return Response.json({ reply });
  } catch (error) {
    console.error("chatWithBot error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}