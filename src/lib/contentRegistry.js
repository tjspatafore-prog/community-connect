import React from "react";

// Central registry of every editable content block on the site.
// Each block: { key, page, group, label, type, default }
// type: text | longtext | image | link | number
// In displayed text, *wrapped* words render italic and \n renders a line break.

const HERO_IMG = "https://media.base44.com/images/public/6a72773b82427ce221f0dbca/276b6d286_degca-children-1024x576.jpg";
const FOUNDER_IMG = "https://media.base44.com/images/public/6a72773b82427ce221f0dbca/6e6f9b0c8_degcaorg-welcome-video.jpg";
const JILL_VIDEO = "https://media.base44.com/videos/public/6a72773b82427ce221f0dbca/d824c24d4_mrs-jill-spatafor-video.mp4";
const MEAL_IMG = "https://media.base44.com/images/public/6a72773b82427ce221f0dbca/9f2365ebb_degcaorg-children-eating.jpg";
const TEAM_IMG = "https://media.base44.com/images/public/6a72773b82427ce221f0dbca/f756148e2_degca-staff-300x116.jpg";
const LOGO_URL = "https://media.base44.com/images/public/6a72773b82427ce221f0dbca/bc3480a6c_RaisingaKingdomGeneration1.png";

export const CONTENT_PAGES = [
  {
    page: "Site", label: "Site Branding", groups: [
      { group: "Logo & Name", blocks: [
        { key: "brand.logo", label: "Logo image URL", type: "image", default: LOGO_URL },
        { key: "brand.name", label: "Site name (top of navbar)", type: "text", default: "DEGCA" },
        { key: "brand.tagline", label: "Tagline under the name", type: "text", default: "raising a kingdom generation" },
        { key: "brand.donate_label", label: "Donate button label", type: "text", default: "Donate Now" },
      ]},
      { group: "Navigation Links", blocks: [
        { key: "brand.nav_sponsor", label: "Sponsor a Child link label", type: "text", default: "Sponsor a Child" },
        { key: "brand.nav_catalog", label: "Gift Catalog link label", type: "text", default: "Gift Catalog" },
        { key: "brand.nav_campaigns", label: "Fundraising link label", type: "text", default: "Fundraising" },
        { key: "brand.nav_about", label: "Our Story link label", type: "text", default: "Our Story" },
        { key: "brand.nav_blog", label: "Blog link label", type: "text", default: "Blog" },
        { key: "brand.nav_gallery", label: "Gallery link label", type: "text", default: "Gallery" },
        { key: "brand.nav_portal", label: "Portal link label", type: "text", default: "Portal" },
      ]},
    ],
  },
  {
    page: "Footer", label: "Footer", groups: [
      { group: "Footer", blocks: [
        { key: "footer.description", label: "Organization description", type: "longtext", default: "The David E. Gregory Christian Academy (DEGCA) helps children discover and maximize their God-given potential — with your support, we give them more than a fighting chance." },
        { key: "footer.address", label: "Address", type: "text", default: "Kasoa, Ghana" },
        { key: "footer.phone", label: "Phone", type: "text", default: "+233 20 431 2693" },
        { key: "footer.email", label: "Email", type: "text", default: "hello@degca.org" },
        { key: "footer.facebook", label: "Facebook URL", type: "link", default: "https://www.facebook.com/" },
        { key: "footer.copyright", label: "Copyright name", type: "text", default: "David E. Gregory Christian Academy" },
      ]},
    ],
  },
  {
    page: "Home", label: "Home Page", groups: [
      { group: "Hero", blocks: [
        { key: "home.hero.eyebrow", label: "Eyebrow", type: "text", default: "Ignite an Eternal Impact" },
        { key: "home.hero.title", label: "Headline", type: "longtext", default: "Raising a\n*Kingdom* Generation" },
        { key: "home.hero.subtitle", label: "Subtitle", type: "longtext", default: "We help children discover and maximize their God-given potential. With your support, we give them more than a fighting chance." },
        { key: "home.hero.image", label: "Background image URL", type: "image", default: HERO_IMG },
        { key: "home.hero.cta1_label", label: "Primary button label", type: "text", default: "Sponsor a Child" },
        { key: "home.hero.cta1_link", label: "Primary button link", type: "link", default: "/children" },
        { key: "home.hero.cta2_label", label: "Secondary button label", type: "text", default: "Donate Now" },
        { key: "home.hero.cta2_link", label: "Secondary button link", type: "link", default: "/donate" },
        { key: "home.hero.stat_raised", label: "Stat 1 label", type: "text", default: "Raised" },
        { key: "home.hero.stat_sponsors", label: "Stat 2 label", type: "text", default: "Sponsors" },
        { key: "home.hero.stat_children", label: "Stat 3 label", type: "text", default: "Children" },
      ]},
      { group: "Values", blocks: [
        { key: "home.values.eyebrow", label: "Eyebrow", type: "text", default: "what we cultivate" },
        { key: "home.values.title", label: "Heading", type: "longtext", default: "Six roots that anchor *every life* we touch." },
        { key: "home.values.1.title", label: "Value 1 title", type: "text", default: "Love" },
        { key: "home.values.1.desc", label: "Value 1 description", type: "longtext", default: "Uncompromising and unadulterated." },
        { key: "home.values.2.title", label: "Value 2 title", type: "text", default: "Education" },
        { key: "home.values.2.desc", label: "Value 2 description", type: "longtext", default: "Broad and inclusive, empowering self-growth." },
        { key: "home.values.3.title", label: "Value 3 title", type: "text", default: "Nutrition" },
        { key: "home.values.3.desc", label: "Value 3 description", type: "longtext", default: "Building blocks for the body, mind, and soul." },
        { key: "home.values.4.title", label: "Value 4 title", type: "text", default: "Health" },
        { key: "home.values.4.desc", label: "Value 4 description", type: "longtext", default: "Care that is proactive and preventative." },
        { key: "home.values.5.title", label: "Value 5 title", type: "text", default: "Kingdom" },
        { key: "home.values.5.desc", label: "Value 5 description", type: "longtext", default: "Where our purpose & passion starts and ends." },
        { key: "home.values.6.title", label: "Value 6 title", type: "text", default: "Dreams" },
        { key: "home.values.6.desc", label: "Value 6 description", type: "longtext", default: "Whether doctor or servant, we help manifest them." },
      ]},
      { group: "Gallery Preview", blocks: [
        { key: "home.gallery.eyebrow", label: "Eyebrow", type: "text", default: "gallery of hope" },
        { key: "home.gallery.title", label: "Heading", type: "longtext", default: "Meet the children whose *futures* you can shape." },
        { key: "home.gallery.link", label: "Link label", type: "text", default: "View all children" },
      ]},
      { group: "Founder Story", blocks: [
        { key: "home.story.eyebrow", label: "Eyebrow", type: "text", default: "the story" },
        { key: "home.story.title", label: "Heading", type: "longtext", default: "A vision born from *one father's* compassion." },
        { key: "home.story.body1", label: "Body paragraph 1", type: "longtext", default: "David E. Gregory, the spiritual father of DEGCA, explains his goal and vision for the academy — dedicated to helping children discover their potential and reach their full promise in life." },
        { key: "home.story.body2", label: "Body paragraph 2", type: "longtext", default: "David's passion for helping others led him to found the David E. Gregory Christian Academy, and he is committed to making a difference in the lives of children in Ghana and around the world." },
        { key: "home.story.video", label: "YouTube video ID", type: "text", default: "RlyclXWKx9s" },
        { key: "home.story.poster", label: "Poster image URL", type: "image", default: FOUNDER_IMG },
      ]},
      { group: "Partner Testimonial", blocks: [
        { key: "home.testimonial.eyebrow", label: "Eyebrow", type: "text", default: "a word from a partner" },
        { key: "home.testimonial.quote", label: "Quote", type: "longtext", default: "They are not only giving kids important skills in reading, writing, and math — they are also teaching kids about Jesus. In spite of everything, these beautiful students show up each day with a smile." },
        { key: "home.testimonial.name", label: "Name", type: "text", default: "Mrs. Jill Spatafor" },
        { key: "home.testimonial.role", label: "Role", type: "text", default: "Educator · 30 years · U.S. Partner" },
        { key: "home.testimonial.body", label: "Body paragraph", type: "longtext", default: "The kids eat a meal each school day, but still lack running water, electricity, and air conditioning. Please partner with us — and celebrate that you have a part in spreading the name of Jesus to many precious children and families in Ghana." },
        { key: "home.testimonial.video", label: "Video URL", type: "link", default: JILL_VIDEO },
        { key: "home.testimonial.poster", label: "Poster image URL", type: "image", default: MEAL_IMG },
      ]},
      { group: "Your Support", blocks: [
        { key: "home.support.eyebrow", label: "Eyebrow", type: "text", default: "your support" },
        { key: "home.support.title", label: "Heading", type: "longtext", default: "Your gift becomes *tangible hope*." },
        { key: "home.support.body", label: "Body", type: "longtext", default: "These children are living in poverty. Your support helps provide hope for a better future — here's exactly what your generosity makes possible:" },
        { key: "home.support.image", label: "Image URL", type: "image", default: MEAL_IMG },
        { key: "home.support.1.text", label: "Support item 1", type: "longtext", default: "Medical checkups, keeping children healthy and in school." },
        { key: "home.support.2.text", label: "Support item 2", type: "longtext", default: "Books, supplies, and qualified teachers." },
        { key: "home.support.3.text", label: "Support item 3", type: "longtext", default: "A nourishing meal every school day." },
        { key: "home.support.4.text", label: "Support item 4", type: "longtext", default: "Clean water and basic sanitation." },
        { key: "home.support.5.text", label: "Support item 5", type: "longtext", default: "Safe, stable classroom facilities." },
        { key: "home.support.6.text", label: "Support item 6", type: "longtext", default: "Spiritual formation and mentorship." },
      ]},
      { group: "Fundraising Preview", blocks: [
        { key: "home.fundraising.eyebrow", label: "Eyebrow", type: "text", default: "community fundraising" },
        { key: "home.fundraising.title", label: "Heading", type: "longtext", default: "Campaigns moving *right now*." },
        { key: "home.fundraising.link", label: "Link label", type: "text", default: "All campaigns" },
      ]},
      { group: "Get Involved CTA", blocks: [
        { key: "home.cta.eyebrow", label: "Eyebrow", type: "text", default: "Get Involved" },
        { key: "home.cta.title", label: "Heading", type: "longtext", default: "You have the power to change a life *today*." },
        { key: "home.cta.body", label: "Body", type: "longtext", default: "Join a fundraising campaign — or create your own. Every little bit helps, and we are so grateful for your support." },
        { key: "home.cta.cta1_label", label: "Button 1 label", type: "text", default: "Start a Campaign" },
        { key: "home.cta.cta1_link", label: "Button 1 link", type: "link", default: "/campaigns/create" },
        { key: "home.cta.cta2_label", label: "Button 2 label", type: "text", default: "Give Now" },
        { key: "home.cta.cta2_link", label: "Button 2 link", type: "link", default: "/donate" },
      ]},
    ],
  },
  {
    page: "About", label: "About Page", groups: [
      { group: "Hero", blocks: [
        { key: "about.hero.eyebrow", label: "Eyebrow", type: "text", default: "our story" },
        { key: "about.hero.title", label: "Headline", type: "longtext", default: "More than a fighting *chance*." },
        { key: "about.hero.subtitle", label: "Subtitle", type: "longtext", default: "DEGCA is a non-profit that helps children discover and maximize their God-given potential — providing resources for their growth, success, and contribution to society." },
      ]},
      { group: "Mission", blocks: [
        { key: "about.mission.badge", label: "Badge label", type: "text", default: "Our Mission" },
        { key: "about.mission.title", label: "Heading", type: "longtext", default: "Raising a Kingdom Generation — one child at a time." },
        { key: "about.mission.body1", label: "Body paragraph 1", type: "longtext", default: "David E. Gregory, the spiritual father of DEGCA, founded the David E. Gregory Christian Academy out of a passion to help children reach their full potential in life — not just academically, but spiritually, physically, and emotionally." },
        { key: "about.mission.body2", label: "Body paragraph 2", type: "longtext", default: "In Ghana, beautiful students show up each day ready to learn, even while lacking running water, electricity, and air conditioning. We exist to change that — providing meals, education, healthcare, and the love of Jesus." },
        { key: "about.mission.image", label: "Image URL", type: "image", default: HERO_IMG },
        { key: "about.mission.cta1_label", label: "Button 1 label", type: "text", default: "Sponsor a Child" },
        { key: "about.mission.cta1_link", label: "Button 1 link", type: "link", default: "/children" },
        { key: "about.mission.cta2_label", label: "Button 2 label", type: "text", default: "Donate" },
        { key: "about.mission.cta2_link", label: "Button 2 link", type: "link", default: "/donate" },
      ]},
      { group: "Impact", blocks: [
        { key: "about.impact.eyebrow", label: "Eyebrow", type: "text", default: "our impact" },
        { key: "about.impact.title", label: "Heading", type: "longtext", default: "Love, measured." },
        { key: "about.impact.stat1_label", label: "Stat 1 label", type: "text", default: "Total raised" },
        { key: "about.impact.stat2_label", label: "Stat 2 label", type: "text", default: "Children in our care" },
        { key: "about.impact.stat3_label", label: "Stat 3 label", type: "text", default: "Community campaigns" },
        { key: "about.impact.mini1_value", label: "Mini stat 1 value", type: "text", default: "186" },
        { key: "about.impact.mini1_label", label: "Mini stat 1 label", type: "text", default: "Children supported" },
        { key: "about.impact.mini2_value", label: "Mini stat 2 value", type: "text", default: "248" },
        { key: "about.impact.mini2_label", label: "Mini stat 2 label", type: "text", default: "Active sponsors" },
        { key: "about.impact.mini3_value", label: "Mini stat 3 value", type: "text", default: "3" },
        { key: "about.impact.mini3_label", label: "Mini stat 3 label", type: "text", default: "Meals daily" },
        { key: "about.impact.mini4_value", label: "Mini stat 4 value", type: "text", default: "100%" },
        { key: "about.impact.mini4_label", label: "Mini stat 4 label", type: "text", default: "To the kids" },
      ]},
      { group: "Transparency", blocks: [
        { key: "about.transparency.eyebrow", label: "Eyebrow", type: "text", default: "where your money goes" },
        { key: "about.transparency.title", label: "Heading", type: "longtext", default: "Every dollar, *accounted for*." },
        { key: "about.transparency.body", label: "Body", type: "longtext", default: "We believe trust is earned through transparency. Here's how your generosity is put to work:" },
        { key: "about.transparency.p1_label", label: "Slice 1 label", type: "text", default: "Programs (meals, education, care)" },
        { key: "about.transparency.p1_value", label: "Slice 1 percent", type: "number", default: "85" },
        { key: "about.transparency.p2_label", label: "Slice 2 label", type: "text", default: "Administration" },
        { key: "about.transparency.p2_value", label: "Slice 2 percent", type: "number", default: "10" },
        { key: "about.transparency.p3_label", label: "Slice 3 label", type: "text", default: "Fundraising" },
        { key: "about.transparency.p3_value", label: "Slice 3 percent", type: "number", default: "5" },
      ]},
      { group: "Team", blocks: [
        { key: "about.team.eyebrow", label: "Eyebrow", type: "text", default: "our team" },
        { key: "about.team.title", label: "Heading", type: "longtext", default: "The hands and hearts behind DEGCA." },
        { key: "about.team.image", label: "Team photo URL", type: "image", default: TEAM_IMG },
        { key: "about.team.caption", label: "Caption", type: "longtext", default: "Teachers, volunteers, and staff — wearing the DEGCA crest with pride, serving children every day." },
      ]},
      { group: "Quote", blocks: [
        { key: "about.quote.text", label: "Quote", type: "longtext", default: "Whether doctor or servant, we help manifest their dreams." },
        { key: "about.quote.attribution", label: "Attribution", type: "text", default: "— the heart of DEGCA" },
      ]},
      { group: "Closing CTA", blocks: [
        { key: "about.cta.title", label: "Heading", type: "longtext", default: "Your part in the *story*." },
        { key: "about.cta.body", label: "Body", type: "longtext", default: "Sponsor a child, give once, or start a campaign — and celebrate the fact that you have a part in spreading hope to precious children and families." },
        { key: "about.cta.cta1_label", label: "Button 1 label", type: "text", default: "Sponsor a Child" },
        { key: "about.cta.cta1_link", label: "Button 1 link", type: "link", default: "/children" },
        { key: "about.cta.cta2_label", label: "Button 2 label", type: "text", default: "Start a Campaign" },
        { key: "about.cta.cta2_link", label: "Button 2 link", type: "link", default: "/campaigns/create" },
      ]},
    ],
  },
  {
    page: "Donate", label: "Donate Page", groups: [
      { group: "Hero", blocks: [
        { key: "donate.hero.eyebrow", label: "Eyebrow", type: "text", default: "give a gift of impact" },
        { key: "donate.hero.title", label: "Headline", type: "longtext", default: "Every gift is a *seed* of hope." },
        { key: "donate.hero.subtitle", label: "Subtitle", type: "longtext", default: "A one-time gift fuels meals, medical care, books, and clean water for children who need it most. 100% Goes to expanding the Kingdom through DEGCA." },
      ]},
      { group: "Where Your Gift Goes", blocks: [
        { key: "donate.where.badge", label: "Badge label", type: "text", default: "Where your gift goes" },
        { key: "donate.where.item1", label: "Tier 1", type: "longtext", default: "$10 — feeds a child nutritious meals for a week." },
        { key: "donate.where.item2", label: "Tier 2", type: "longtext", default: "$50 — stocks a classroom with books & supplies." },
        { key: "donate.where.item3", label: "Tier 3", type: "longtext", default: "$100 — a full medical checkup for five children." },
        { key: "donate.where.item4", label: "Tier 4", type: "longtext", default: "$250 — helps build safe, stable classroom facilities." },
        { key: "donate.where.sponsor_label", label: "Sponsor link label", type: "text", default: "Meet the children" },
        { key: "donate.where.sponsor_link", label: "Sponsor link URL", type: "link", default: "/children" },
      ]},
      { group: "Founder Quote", blocks: [
        { key: "donate.quote.text", label: "Quote", type: "longtext", default: "We give them more than a fighting chance." },
        { key: "donate.quote.attribution", label: "Attribution", type: "text", default: "— David E. Gregory, Founder" },
      ]},
    ],
  },
  {
    page: "Children", label: "Children Page", groups: [
      { group: "Hero", blocks: [
        { key: "children.hero.eyebrow", label: "Eyebrow", type: "text", default: "sponsor a child" },
        { key: "children.hero.title", label: "Headline", type: "longtext", default: "The Gallery of *Hope*" },
        { key: "children.hero.subtitle", label: "Subtitle", type: "longtext", default: "When children find out they've been sponsored, the joy is indescribable. Knowing someone across the globe cares means more than you can imagine — it changes their future, and yours too." },
      ]},
    ],
  },
  {
    page: "Catalog", label: "Gift Catalog Page", groups: [
      { group: "Hero", blocks: [
        { key: "catalog.hero.eyebrow", label: "Eyebrow", type: "text", default: "the gift catalog" },
        { key: "catalog.hero.title", label: "Headline", type: "longtext", default: "Gifts that *change* a life." },
        { key: "catalog.hero.subtitle", label: "Subtitle", type: "longtext", default: "Choose a tangible gift — a Bible, meals, school supplies, medical care — and give it in someone's honor. Every gift goes directly to the children of DEGCA." },
      ]},
    ],
  },
  {
    page: "Campaigns", label: "Campaigns Page", groups: [
      { group: "Hero", blocks: [
        { key: "campaigns.hero.eyebrow", label: "Eyebrow", type: "text", default: "fundraising" },
        { key: "campaigns.hero.title", label: "Headline", type: "longtext", default: "Campaigns led by our *community*." },
        { key: "campaigns.hero.subtitle", label: "Subtitle", type: "longtext", default: "Join a campaign — or launch your own to rally your friends and family around a child, a classroom, or a cause." },
        { key: "campaigns.hero.cta_label", label: "Button label", type: "text", default: "Start a Campaign" },
      ]},
    ],
  },
  {
    page: "Bot", label: "Help Bot", groups: [
      { group: "Bot Personality", blocks: [
        { key: "bot.greeting", label: "Greeting message", type: "longtext", default: "Hi! I'm the DEGCA helper bot. Ask me anything about sponsoring a child, giving, billing, or our mission. 💛" },
        { key: "bot.suggested_q1", label: "Suggested question 1", type: "text", default: "How do I sponsor a child?" },
        { key: "bot.suggested_q2", label: "Suggested question 2", type: "text", default: "What does my sponsorship provide?" },
        { key: "bot.suggested_q3", label: "Suggested question 3", type: "text", default: "How do I update my payment method?" },
        { key: "bot.suggested_q4", label: "Suggested question 4", type: "text", default: "Can I give a gift in someone's honor?" },
      ]},
      { group: "Bot Knowledge", blocks: [
        { key: "bot.knowledge", label: "Extra knowledge for the bot (supplements built-in knowledge)", type: "longtext", default: "" },
      ]},
    ],
  },
  {
    page: "Emails", label: "Email Confirmations", groups: [
      { group: "Email Header", blocks: [
        { key: "email.header.text", label: "Header text (top of every donation email)", type: "longtext", default: "Thank you for your generosity to the David E. Gregory Christian Academy. Your gift is helping children in Ghana discover and maximize their God-given potential." },
      ]},
      { group: "Email Footer", blocks: [
        { key: "email.footer.text", label: "Footer text (bottom of every donation email)", type: "longtext", default: "With gratitude,\nThe DEGCA Team\n\nDavid E. Gregory Christian Academy\nAgona Nsaba, Ghana\nhello@degca.org" },
      ]},
      { group: "Sponsor Portal Instructions", blocks: [
        { key: "email.sponsor.portal_text", label: "Portal registration instructions (sponsorship emails only)", type: "longtext", default: "As a sponsor, you can stay connected with your child through our Sponsor Portal — view updates, write letters, and track their progress. Create your free account using the email you donated with:" },
      ]},
      { group: "Email Subject Lines", blocks: [
        { key: "email.subject.sponsorship", label: "Sponsorship email subject", type: "text", default: "You're sponsoring a child at DEGCA — thank you!" },
        { key: "email.subject.donation", label: "One-time donation email subject", type: "text", default: "Thank you for your gift to DEGCA" },
        { key: "email.subject.campaign", label: "Campaign gift email subject", type: "text", default: "Thank you for supporting our campaign!" },
        { key: "email.subject.gift", label: "Gift catalog email subject", type: "text", default: "Thank you for your gift from the DEGCA catalog!" },
      ]},
    ],
  },
];

// Flat map of key -> default value for fast lookup.
export const defaultMap = {};
CONTENT_PAGES.forEach((p) =>
  p.groups.forEach((g) =>
    g.blocks.forEach((b) => {
      defaultMap[b.key] = b.default;
    })
  )
);

// Render a content string with lightweight rich-text:
//  *wrapped*  -> italic <em>,  \n  -> <br/>.
export function renderRich(text) {
  if (text == null) return "";
  const lines = String(text).split("\n");
  const out = [];
  lines.forEach((line, li) => {
    if (li > 0) out.push(React.createElement("br", { key: `br${li}` }));
    const parts = line.split(/(\*[^*]+\*)/g);
    parts.forEach((part, pi) => {
      if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) {
        out.push(React.createElement("em", { key: `e${li}-${pi}`, className: "italic" }, part.slice(1, -1)));
      } else if (part) {
        out.push(part);
      }
    });
  });
  return out;
}