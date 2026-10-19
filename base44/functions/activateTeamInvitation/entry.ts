import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { token } = await req.json();
    if (!token) return Response.json({ error: 'token is required' }, { status: 400 });

    // Look up the invitation by token
    const invitations = await base44.asServiceRole.entities.TeamInvitation.filter(
      { token, active: true },
      undefined,
      10
    );

    if (!invitations || invitations.length === 0) {
      return Response.json({ error: 'Invalid or revoked invitation link' }, { status: 404 });
    }

    const invitation = invitations[0];

    // Check expiry
    if (invitation.expires_date) {
      const expiry = new Date(invitation.expires_date);
      if (expiry.getTime() < Date.now()) {
        return Response.json({ error: 'This invitation link has expired' }, { status: 410 });
      }
    }

    // Update the user's role to marketing
    await base44.asServiceRole.entities.User.update(user.id, { role: 'marketing' });

    // Increment use count
    await base44.asServiceRole.entities.TeamInvitation.update(invitation.id, {
      use_count: (invitation.use_count || 0) + 1,
    });

    return Response.json({ ok: true, message: 'Team access activated' });
  } catch (error) {
    console.log('activateTeamInvitation error: ' + error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}