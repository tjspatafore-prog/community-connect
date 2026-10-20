import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { recordAuditEvent } from "../../shared/audit.ts";

// Admin-only review of team-submitted drafts. Approving is the only path that
// turns a draft into live site content, and only an admin can reach it.

const DECISIONS = ["approve", "reject", "request_revision"];

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (user.role !== "admin") {
      return Response.json({ error: "Admin access required" }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const draftId = String(body?.draft_id || "");
    const decision = String(body?.decision || "");
    const note = String(body?.review_note || "").trim().slice(0, 1000);

    if (!draftId || !DECISIONS.includes(decision)) {
      return Response.json({ error: "A draft id and a valid decision are required" }, { status: 400 });
    }

    let draft = null;
    try {
      draft = await base44.asServiceRole.entities.ContentDraft.get(draftId);
    } catch (e) {}
    if (!draft) return Response.json({ error: "Draft not found" }, { status: 404 });
    if (draft.status === "approved") {
      return Response.json({ error: "This draft has already been approved" }, { status: 409 });
    }

    // Publishing only happens here, with the service role.
    let publishedId = "";
    let publishedType = "none";
    if (decision === "approve") {
      if (draft.content_type === "Blog Post") {
        const created = await base44.asServiceRole.entities.BlogPost.create({
          title: draft.title,
          body: draft.body || draft.excerpt || "",
          excerpt: draft.excerpt || "",
          author: draft.submitted_by_name || "",
          image_url: draft.image_url || "",
          category: draft.category || "",
          posted_date: new Date().toISOString(),
          active: true,
        });
        publishedId = created.id;
        publishedType = "BlogPost";
      } else if (draft.content_type === "Gallery Photo") {
        const created = await base44.asServiceRole.entities.GalleryImage.create({
          image_url: draft.image_url,
          media_type: "image",
          categories: draft.category ? [draft.category] : ["Team Submission"],
          posted_date: new Date().toISOString(),
          active: true,
          sort_order: 0,
        });
        publishedId = created.id;
        publishedType = "GalleryImage";
      }
      // Social Media Post: approved for the team to use; nothing is published to the site.
    }

    const status =
      decision === "approve" ? "approved" : decision === "reject" ? "rejected" : "revision_requested";

    await base44.asServiceRole.entities.ContentDraft.update(draftId, {
      status,
      reviewed_by_email: user.email || "",
      reviewed_by_name: user.full_name || "",
      review_note: note,
      reviewed_date: new Date().toISOString(),
      published_id: publishedId,
      published_type: publishedType,
    });

    await recordAuditEvent(base44, {
      actor_email: user.email,
      actor_name: user.full_name || "",
      actor_role: user.role,
      action:
        decision === "approve"
          ? "draft_approved"
          : decision === "reject"
          ? "draft_rejected"
          : "draft_revision_requested",
      category: "content",
      target_type: "ContentDraft",
      target_id: draftId,
      target_label: draft.title,
      outcome: "success",
      details: note ? "Review note left for the submitter" : "No review note",
    });

    return Response.json({ ok: true, status, published_id: publishedId });
  } catch (error) {
    console.log("reviewContentDraft error: " + error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}