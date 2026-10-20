import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { recordAuditEvent } from "../../shared/audit.ts";

// Team members can only *submit* content. Publishing happens in
// reviewContentDraft, which is admin-only, so nothing they send can go live
// without an admin approving it first.

const ALLOWED_TYPES = ["Blog Post", "Gallery Photo", "Social Media Post"];
const LIMITS = { title: 200, excerpt: 400, body: 12000, category: 60 };

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "admin" && user.role !== "marketing") {
      return Response.json({ error: "Team access required" }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const contentType = String(body?.content_type || "");
    const title = String(body?.title || "").trim();
    const excerpt = String(body?.excerpt || "").trim();
    const text = String(body?.body || "").trim();
    const imageUrl = String(body?.image_url || "").trim();
    const category = String(body?.category || "").trim();

    if (!ALLOWED_TYPES.includes(contentType)) {
      return Response.json({ error: "Unsupported content type" }, { status: 400 });
    }
    if (title.length < 3 || title.length > LIMITS.title) {
      return Response.json({ error: "Please give the draft a title (3-200 characters)" }, { status: 400 });
    }
    if (excerpt.length > LIMITS.excerpt || text.length > LIMITS.body || category.length > LIMITS.category) {
      return Response.json({ error: "Draft is too long" }, { status: 400 });
    }
    if (!text && !imageUrl) {
      return Response.json({ error: "Add the draft text or an image" }, { status: 400 });
    }
    if (contentType === "Gallery Photo" && !imageUrl) {
      return Response.json({ error: "Gallery photos need an image" }, { status: 400 });
    }

    const draft = await base44.asServiceRole.entities.ContentDraft.create({
      content_type: contentType,
      title,
      excerpt,
      body: text,
      image_url: imageUrl,
      category,
      status: "pending_approval",
      submitted_by_email: user.email || "",
      submitted_by_name: user.full_name || user.email || "",
      submitted_by_role: user.role,
    });

    // Notify every admin so the draft can be reviewed.
    let notified = 0;
    try {
      let appUrl = "";
      try {
        const headerUrl = req.headers.get("x-base44-app-url");
        if (headerUrl) appUrl = new URL(headerUrl).origin;
      } catch (e) {}
      const reviewUrl = (appUrl || "https://degca.org") + "/admin";

      const admins = await base44.asServiceRole.entities.User.filter({ role: "admin" });
      const recipients = (admins || []).map((a) => a.email).filter(Boolean).slice(0, 10);
      const results = await Promise.allSettled(
        recipients.map((email) =>
          base44.asServiceRole.integrations.Core.SendEmail({
            to: email,
            template_name: "DraftSubmitted",
            variables: {
              admin_name: "",
              submitter_name: draft.submitted_by_name,
              draft_type: contentType,
              draft_title: title,
              review_url: reviewUrl,
            },
          })
        )
      );
      notified = results.filter((r) => r.status === "fulfilled").length;
    } catch (e) {
      console.log("Draft notification failed: " + (e?.message || String(e)));
    }

    await recordAuditEvent(base44, {
      actor_email: user.email,
      actor_name: user.full_name || "",
      actor_role: user.role,
      action: "draft_submitted",
      category: "content",
      target_type: "ContentDraft",
      target_id: draft.id,
      target_label: title,
      outcome: "success",
      details: contentType + " · pending admin approval",
    });

    return Response.json({ ok: true, id: draft.id, notified });
  } catch (error) {
    console.log("submitContentDraft error: " + error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}