import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => ({}));
    const { prayer_id } = body;

    if (!prayer_id) {
      return Response.json({ error: "prayer_id is required" }, { status: 400 });
    }

    const prayer = await base44.asServiceRole.entities.PrayerRequest.get(prayer_id);
    if (!prayer) {
      return Response.json({ error: "Prayer request not found" }, { status: 404 });
    }

    const newCount = (prayer.prayer_count || 0) + 1;
    await base44.asServiceRole.entities.PrayerRequest.update(prayer_id, {
      prayer_count: newCount,
    });

    return Response.json({ success: true, prayer_count: newCount });
  } catch (error) {
    console.error("incrementPrayerCount error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}