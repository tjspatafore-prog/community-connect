// JSON-LD structured-data builders for rich results.
// Centralizes schema so pages stay clean and the data stays consistent.

const SITE_URL = "https://degca.base44.app";
const LOGO =
  "https://media.base44.com/images/public/6a72773b82427ce221f0dbca/bc3480a6c_RaisingaKingdomGeneration1.png";

const ORG_BASE = {
  "@context": "https://schema.org",
  "@type": ["NGO", "Organization"],
  name: "David E. Gregory Christian Academy",
  alternateName: "DEGCA",
  url: SITE_URL,
  logo: LOGO,
  image: LOGO,
  description:
    "DEGCA is a Christian non-profit academy in Kasoa, Ghana helping children discover and maximize their God-given potential through education, nutrition, healthcare, and spiritual formation.",
  foundingDate: "2019",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Kasoa",
    addressCountry: "GH",
  },
  areaServed: "Ghana",
  sameAs: ["https://www.facebook.com/degca"],
};

/** Organization / NGO schema for the home page and global footer. */
export function organizationSchema() {
  return {
    ...ORG_BASE,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "hello@degca.org",
      availableLanguage: ["English"],
    },
  };
}

/** AboutPage schema for the About page. */
export function aboutSchema(url) {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "About DEGCA",
    url: url || SITE_URL + "/about",
    description:
      "The story, mission, and impact of the David E. Gregory Christian Academy — a Christian non-profit helping children in Ghana reach their full potential.",
    mainEntity: ORG_BASE,
  };
}

/** BlogPosting schema for a single blog post. */
export function blogPostingSchema(post, url) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt || String(post.body || "").slice(0, 160),
    image: post.image_url ? [post.image_url] : [LOGO],
    datePublished: post.posted_date || post.created_date,
    dateModified: post.updated_date || post.posted_date,
    author: post.author
      ? { "@type": "Person", name: post.author }
      : { "@type": "Organization", name: "DEGCA" },
    publisher: {
      "@type": "Organization",
      name: "David E. Gregory Christian Academy",
      logo: { "@type": "ImageObject", url: LOGO },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url || SITE_URL,
    },
  };
}

/** Person schema for a child profile (uses Person type with limited fields). */
export function childSchema(child, url) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: child.name,
    image: child.photo_url ? [child.photo_url] : undefined,
    gender: child.gender,
    description: child.bio || child.story || `Sponsor ${child.name} through DEGCA.`,
    url: url || SITE_URL,
    knowsAbout: child.dream ? [child.dream] : undefined,
  };
}

/** DonationPage / Campaign schema for a fundraising campaign. */
export function campaignSchema(campaign, url) {
  return {
    "@context": "https://schema.org",
    "@type": "DonationPage",
    name: campaign.title,
    description: campaign.description,
    image: campaign.image_url ? [campaign.image_url] : undefined,
    url: url || SITE_URL,
    beneficiary: {
      "@type": "Organization",
      name: "David E. Gregory Christian Academy",
    },
    agent: campaign.organizer_name
      ? { "@type": "Person", name: campaign.organizer_name }
      : undefined,
  };
}

/** BreadcrumbList schema. items = [{ name, url }] */
export function breadcrumbSchema(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };
}

/** FAQPage schema. faqs = [{ question, answer }] */
export function faqSchema(faqs) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}