import React from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

/**
 * Keyword-aware breadcrumb trail with BreadcrumbList structured data.
 * Props: items = [{ name, to }]
 */
export default function Breadcrumbs({ items = [] }) {
  if (!items.length) return null;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: window.location.origin + it.to,
    })),
  };

  return (
    <>
      <script type="application/ld+json" data-seo="breadcrumb">
        {JSON.stringify(jsonLd)}
      </script>
      <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 text-sm text-muted-foreground">
        {items.map((it, i) => (
          <React.Fragment key={i}>
            {i > 0 && <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/50" />}
            {i < items.length - 1 ? (
              <Link to={it.to} className="hover:text-accent transition-colors font-500">
                {it.name}
              </Link>
            ) : (
              <span className="text-foreground font-600">{it.name}</span>
            )}
          </React.Fragment>
        ))}
      </nav>
    </>
  );
}