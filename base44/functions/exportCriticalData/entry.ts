import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { recordAuditEvent } from '../../shared/audit.ts';

// One-click backup of the records the organization cannot rebuild: giving
// history, donor addresses, sponsorships, children, PenPal pairings and
// volunteer sign-ups. Admin only, capped, and logged in the audit trail.

const ENTITIES = [
  { name: 'Donation', label: 'Donation records' },
  { name: 'Sponsorship', label: 'Sponsorships' },
  { name: 'DonorProfile', label: 'Donor profiles' },
  { name: 'Child', label: 'Child profiles' },
  { name: 'PenPalMatch', label: 'PenPal matches' },
  { name: 'VolunteerSignup', label: 'Volunteer sign-ups' },
  { name: 'ThankYouLog', label: 'Acknowledgements' },
];

const LIMIT = 500;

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

    const data: Record<string, any[]> = {};
    const counts: Record<string, number> = {};
    const truncated: string[] = [];

    for (const entity of ENTITIES) {
      const rows = await base44.asServiceRole.entities[entity.name]
        .list('-created_date', LIMIT)
        .then(rowsOf)
        .catch(() => []);
      data[entity.name] = rows;
      counts[entity.name] = rows.length;
      if (rows.length >= LIMIT) truncated.push(entity.name);
    }

    const total = Object.values(counts).reduce((s, n) => s + n, 0);
    const generatedAt = new Date().toISOString();

    await recordAuditEvent(base44, {
      actor_email: user.email || '',
      actor_name: user.full_name || '',
      actor_role: user.role || 'admin',
      action: 'backup_exported',
      category: 'data',
      target_type: 'backup',
      outcome: 'success',
      details: `${total} records across ${ENTITIES.length} entities`,
    });

    return Response.json({
      generated_at: generatedAt,
      limit_per_entity: LIMIT,
      counts,
      truncated,
      total,
      data,
    });
  } catch (error: any) {
    console.log('exportCriticalData error: ' + (error?.message || String(error)));
    return Response.json({ error: error?.message || 'Backup failed' }, { status: 500 });
  }
}