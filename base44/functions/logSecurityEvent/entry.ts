import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { recordAuditEvent } from "../../shared/audit.ts";

// Records access changes (granting, changing, or revoking team access) in the
// audit trail. The actor is always taken from the signed-in session, never
// from the request payload, so entries cannot be forged.

const ALLOWED_ACTIONS = ["role_change", "access_granted", "access_revoked"];

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "admin" && user.role !== "marketing") {
      return Response.json({ error: "Team access required" }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || "");
    if (!ALLOWED_ACTIONS.includes(action)) {
      return Response.json({ error: "Unsupported action" }, { status: 400 });
    }
    if (user.role !== "admin") {
      return Response.json({ error: "Only admins can record access changes" }, { status: 403 });
    }

    await recordAuditEvent(base44, {
      actor_email: user.email,
      actor_name: user.full_name || "",
      actor_role: user.role,
      action,
      category: "access",
      target_type: "User",
      target_id: String(body?.target_id || "").slice(0, 100),
      target_label: String(body?.target_label || "").slice(0, 200),
      outcome: "success",
      details: String(body?.details || "").slice(0, 500),
    });

    return Response.json({ ok: true });
  } catch (error) {
    console.log("logSecurityEvent error: " + error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}