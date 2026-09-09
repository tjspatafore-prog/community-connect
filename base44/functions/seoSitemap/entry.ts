import { createClientFromRequest } from "npm:@base44/sdk@0.8.40";

// Returns a dynamic sitemap.xml built from the app's known routes and
// entity records (children, campaigns, blog posts). The base URL is derived
// from the request host so it works correctly on a custom domain.

function baseUrl(req: Request): string {
  try {
    const url = new URL(req.url);
    return `${url.protocol}//${url.host}`;
  } catch {
    return "https://degca.base44.app";
  }
}

function esc(s: string): string {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function day(s?: string): string {
  if (!s) return "";
  try {
    return new Date(s).toISOString().slice(0, 10);
  } catch {
    return "";
  }
}

export default async function (req: Request): Promise<Response> {
  try {
    const base = baseUrl(req);
    const b = createClientFromRequest(req);

    const [children, campaigns, posts] = await Promise.all([
      b.asServiceRole.entities.Child.list("-updated_date", 500).catch(() => []),
      b.asServiceRole.entities.Campaign.list("-updated_date", 200).catch(() => []),
      b.asServiceRole.entities.BlogPost.list("-posted_date", 200).catch(() => []),
    ]);

    const lines: string[] = [];
    const add = (path: string, lastmod: string, priority: string, changefreq: string) => {
      let node = `  <url>\n    <loc>${base}${esc(path)}</loc>`;
      if (lastmod) node += `\n    <lastmod>${lastmod}</lastmod>`;
      node += `\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
      lines.push(node);
    };

    // static routes
    const staticPaths: [string, string, string][] = [
      ["/", "1.0", "weekly"],
      ["/sponsor-a-child", "0.9", "weekly"],
      ["/give", "0.9", "weekly"],
      ["/children", "0.9", "weekly"],
      ["/donate", "0.9", "weekly"],
      ["/catalog", "0.8", "weekly"],
      ["/campaigns", "0.8", "weekly"],
      ["/about", "0.7", "monthly"],
      ["/blog", "0.7", "weekly"],
      ["/gallery", "0.6", "weekly"],
      ["/prayer-wall", "0.6", "weekly"],
      ["/volunteer", "0.6", "weekly"],
    ];
    staticPaths.forEach(([p, pr, cf]) => add(p, "", pr, cf));

    // dynamic entity routes
    children.forEach((c: any) => add(`/children/${c.id}`, day(c.updated_date), "0.7", "weekly"));
    campaigns.forEach((c: any) => add(`/campaigns/${c.id}`, day(c.updated_date), "0.7", "weekly"));
    posts
      .filter((p: any) => p.active !== false)
      .forEach((p: any) => add(`/blog/${p.id}`, day(p.posted_date || p.updated_date), "0.6", "monthly"));

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${lines.join("\n")}\n</urlset>\n`;
    return new Response(xml, {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    console.error("seoSitemap error:", error);
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n</urlset>`;
    return new Response(xml, {
      headers: { "Content-Type": "application/xml; charset=utf-8" },
    });
  }
}