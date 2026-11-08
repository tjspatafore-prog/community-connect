import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';

// Monthly reconciliation: compares what Stripe charged in a period with what the
// app recorded, so missing or duplicated gifts are found by staff instead of by
// a donor. Admin only; returns counts, amounts and the exceptions to fix.

const MAX_PAGES = 8;
const PAGE_SIZE = 100;
const MAX_LIST = 40;

function round2(n: number) {
  return Math.round((Number(n) || 0) * 100) / 100;
}

function monthBounds(month: string) {
  const safe = /^\d{4}-\d{2}$/.test(String(month || '')) ? month : new Date().toISOString().slice(0, 7);
  const start = new Date(`${safe}-01T00:00:00Z`);
  const end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1);
  return { start, end, label: safe };
}

async function rowsOf(promise: Promise<any>): Promise<any[]> {
  const res = await promise;
  if (Array.isArray(res)) return res;
  return (res && (res as any).items) || [];
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Admins only' }, { status: 403 });

    const key = secrets.get('STRIPE_API_KEY_DEGCA');
    if (!key) return Response.json({ error: 'Stripe is not configured for this app' }, { status: 500 });

    const body = await req.json().catch(() => ({}));
    const { start, end, label } = monthBounds(body?.month);

    // Pull the period's charges from Stripe, page by page.
    const charges: any[] = [];
    let startingAfter = '';
    for (let page = 0; page < MAX_PAGES; page++) {
      const params = new URLSearchParams();
      params.set('limit', String(PAGE_SIZE));
      params.set('created[gte]', String(Math.floor(start.getTime() / 1000)));
      params.set('created[lt]', String(Math.floor(end.getTime() / 1000)));
      if (startingAfter) params.set('starting_after', startingAfter);

      const res = await fetch(`https://api.stripe.com/v1/charges?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${key}`,
          'Stripe-Version': '2025-10-29.clover',
        },
      });
      const data = await res.json();
      if (!res.ok) {
        return Response.json(
          { error: data?.error?.message || 'Stripe refused the request' },
          { status: 400 }
        );
      }
      const batch = data?.data || [];
      charges.push(...batch);
      if (!data?.has_more || batch.length < PAGE_SIZE) break;
      startingAfter = batch[batch.length - 1].id;
    }

    const paidCharges = charges.filter((c) => c.paid && c.status === 'succeeded');
    const stripeGross = round2(paidCharges.reduce((s, c) => s + (c.amount || 0) / 100, 0));
    const stripeRefunded = round2(
      charges.reduce((s, c) => s + (c.amount_refunded || 0) / 100, 0)
    );

    const donations = await base44.asServiceRole.entities.Donation
      .filter(
        { created_date: { $gte: start.toISOString(), $lt: end.toISOString() } },
        { sort: 'created_date', limit: 500 }
      )
      .then(rowsOf)
      .catch(() => []);

    const appTotal = round2(donations.reduce((s, d) => s + (Number(d.amount) || 0), 0));
    const appRefunded = round2(
      donations.reduce((s, d) => s + (Number(d.refunded_amount) || 0), 0)
    );

    const used = new Set<string>();
    const missingInApp: any[] = [];

    for (const charge of paidCharges) {
      const pi = charge.payment_intent || '';
      let match = donations.find(
        (d) => !used.has(d.id) && pi && d.stripe_payment_intent === pi
      );

      if (!match) {
        const chargeDate = new Date((charge.created || 0) * 1000);
        const email = String(charge.billing_details?.email || charge.receipt_email || '')
          .trim()
          .toLowerCase();
        match = donations.find((d) => {
          if (used.has(d.id) || d.stripe_payment_intent) return false;
          if (round2(Number(d.amount) || 0) !== round2((charge.amount || 0) / 100)) return false;
          const dDate = new Date(d.created_date || 0);
          const sameDays = Math.abs(dDate.getTime() - chargeDate.getTime()) < 1000 * 60 * 60 * 72;
          if (!sameDays) return false;
          const dEmail = String(d.donor_email || '').trim().toLowerCase();
          return !email || !dEmail || email === dEmail;
        });
      }

      if (match) {
        used.add(match.id);
      } else if (missingInApp.length < MAX_LIST) {
        missingInApp.push({
          date: new Date((charge.created || 0) * 1000).toISOString().slice(0, 10),
          amount: round2((charge.amount || 0) / 100),
          email: String(charge.billing_details?.email || charge.receipt_email || ''),
        });
      }
    }

    const missingInStripe = donations
      .filter((d) => !used.has(d.id))
      .slice(0, MAX_LIST)
      .map((d) => ({
        id: d.id,
        date: new Date(d.created_date || 0).toISOString().slice(0, 10),
        amount: round2(Number(d.amount) || 0),
        donor_email: d.donor_email || '',
        type: d.type || '',
        status: d.status || 'completed',
      }));

    return Response.json({
      period: { from: start.toISOString().slice(0, 10), to: end.toISOString().slice(0, 10), month: label },
      stripe: {
        charges: paidCharges.length,
        gross: stripeGross,
        refunded: stripeRefunded,
        net: round2(stripeGross - stripeRefunded),
        truncated: charges.length >= MAX_PAGES * PAGE_SIZE,
      },
      app: {
        donations: donations.length,
        total: appTotal,
        refunded: appRefunded,
        net: round2(appTotal - appRefunded),
      },
      matched: used.size,
      missing_in_app: missingInApp,
      missing_in_stripe: missingInStripe,
      difference: round2(stripeGross - appTotal),
    });
  } catch (error: any) {
    console.log('getStripeReconciliation error: ' + (error?.message || String(error)));
    return Response.json({ error: error?.message || 'Reconciliation failed' }, { status: 500 });
  }
}