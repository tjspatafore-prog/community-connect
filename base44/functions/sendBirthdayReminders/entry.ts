import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";
import { secrets } from "base44:runtime";

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== "admin") {
      return Response.json({ error: "Admin access required" }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const daysAhead = Number(body?.days_ahead) || 14;
    const origin = body?.origin || "https://degca.base44.app";

    const [children, sponsorships] = await Promise.all([
      base44.asServiceRole.entities.Child.list("-created_date", 500),
      base44.asServiceRole.entities.Sponsorship.list("-created_date", 500),
    ]);

    const now = new Date();
    let sent = 0;
    const reminded: string[] = [];

    for (const child of children) {
      if (!child.birthday) continue;
      const bday = new Date(child.birthday);
      if (isNaN(bday.getTime())) continue;

      // Next upcoming occurrence of this month/day.
      const next = new Date(now.getFullYear(), bday.getMonth(), bday.getDate());
      if (next < now) next.setFullYear(now.getFullYear() + 1);
      const daysUntil = Math.ceil((next.getTime() - now.getTime()) / 86400000);
      if (daysUntil < 0 || daysUntil > daysAhead) continue;

      const sponsor = sponsorships.find(
        (s) => s.child_id === child.id && s.status === "active" && s.sponsor_email
      );
      if (!sponsor?.sponsor_email) continue;

      try {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: sponsor.sponsor_email,
          subject: `${child.name}'s birthday is coming up — DEGCA`,
          body: `Hi ${sponsor.sponsor_name || "friend"},\n\n${child.name}'s birthday is on ${next.toLocaleDateString("en-US", { month: "long", day: "numeric" })} — just ${daysUntil} day${daysUntil === 1 ? "" : "s"} away!\n\n${child.dream ? `${child.name} dreams of becoming ${child.dream}. ` : ""}A birthday gift would mean the world.\n\nSend a gift or letter: ${origin}/children/${child.id}\n\nWith gratitude,\nThe DEGCA Team`,
        });
        sent++;
        reminded.push(child.name);
      } catch (e) {
        console.error("Birthday email failed for", child.name, e);
      }
    }

    return Response.json({ sent, checked: children.length, reminded });
  } catch (error) {
    console.error("sendBirthdayReminders error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}