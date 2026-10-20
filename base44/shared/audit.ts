// Shared audit-trail helper.
// Every sensitive action in the app is recorded through here so admins can
// review who did what, when, and whether it succeeded. It never stores
// passwords, API keys, or personal data — only the acting user, the action,
// the target record, and a short text note.

export interface AuditEvent {
  actor_email?: string;
  actor_name?: string;
  actor_role?: string;
  action: string;
  category: "access" | "content" | "payment" | "data";
  target_type?: string;
  target_id?: string;
  target_label?: string;
  outcome?: "success" | "failure" | "blocked";
  details?: string;
}

export async function recordAuditEvent(base44: any, event: AuditEvent): Promise<void> {
  try {
    await base44.asServiceRole.entities.AuditLog.create({
      actor_email: event.actor_email || "",
      actor_name: event.actor_name || "",
      actor_role: event.actor_role || "",
      action: event.action,
      category: event.category,
      target_type: event.target_type || "",
      target_id: event.target_id || "",
      target_label: (event.target_label || "").slice(0, 200),
      outcome: event.outcome || "success",
      details: (event.details || "").slice(0, 500),
    });
  } catch (e) {
    // Never let the audit write break the action it is describing.
    console.log("Audit log write failed: " + (e?.message || String(e)));
  }
}