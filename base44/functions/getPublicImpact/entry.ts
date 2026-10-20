import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Public impact numbers for the website.
// Returns totals only — never names, emails, or individual gifts — so the
// public pages can show progress without exposing donor records.

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);

    const [donationTotals, children, sponsors, campaigns] = await Promise.all([
      base44.asServiceRole.entities.Donation.aggregate({ query: {}, sum: ["amount"] }),
      base44.asServiceRole.entities.Child.count(),
      base44.asServiceRole.entities.Sponsorship.count({ status: "active" }),
      base44.asServiceRole.entities.Campaign.count(),
    ]);

    const totalRaised = Number(donationTotals?.rows?.[0]?.sum_amount || 0);

    return Response.json({
      total_raised: totalRaised,
      children_count: Number(children || 0),
      sponsors_count: Number(sponsors || 0),
      campaigns_count: Number(campaigns || 0),
    });
  } catch (error) {
    console.log("getPublicImpact error: " + error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}