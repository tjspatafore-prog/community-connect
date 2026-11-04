import React from "react";
import { Link } from "react-router-dom";
import { Facebook, Mail, Phone, MapPin } from "lucide-react";
import { useSiteContent } from "@/hooks/useSiteContent";
import NewsletterSignup from "@/components/NewsletterSignup";

export default function Footer({ totalRaised = 0, sponsorCount = 0 }) {
  const { getContent } = useSiteContent();
  const logo = getContent("brand.logo");
  const name = getContent("brand.name");
  const description = getContent("footer.description");
  const address = getContent("footer.address");
  const phone = getContent("footer.phone");
  const email = getContent("footer.email");
  const facebook = getContent("footer.facebook");
  const copyright = getContent("footer.copyright");

  const navSponsor = getContent("brand.nav_sponsor");
  const navCatalog = getContent("brand.nav_catalog");
  const navCampaigns = getContent("brand.nav_campaigns");
  const navAbout = getContent("brand.nav_about");
  const navPortal = getContent("brand.nav_portal");
  const donateLabel = getContent("brand.donate_label");

  return (
    <footer className="relative bg-foreground text-background overflow-hidden">
      {/* Ripple glow dots */}
      <div className="pointer-events-none absolute inset-0 opacity-40">
        <div className="absolute top-12 left-[12%] w-2 h-2 rounded-full bg-accent animate-pulse" style={{ animationDelay: "0s" }} />
        <div className="absolute top-32 left-[28%] w-1.5 h-1.5 rounded-full bg-accent/70 animate-pulse" style={{ animationDelay: "0.8s" }} />
        <div className="absolute top-20 left-[45%] w-1 h-1 rounded-full bg-accent/50 animate-pulse" style={{ animationDelay: "1.4s" }} />
        <div className="absolute top-44 left-[62%] w-2 h-2 rounded-full bg-accent animate-pulse" style={{ animationDelay: "0.4s" }} />
        <div className="absolute top-24 left-[80%] w-1.5 h-1.5 rounded-full bg-accent/70 animate-pulse" style={{ animationDelay: "1.1s" }} />
        <div className="absolute top-56 left-[92%] w-1 h-1 rounded-full bg-accent/50 animate-pulse" style={{ animationDelay: "1.8s" }} />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 sm:px-8 pt-20 pb-10">
        <div className="grid lg:grid-cols-[1.4fr_1fr_1fr_1fr] gap-12 mb-16">
          <div>
            <div className="flex items-center gap-3 mb-5">
              <img
                src={logo}
                alt={`${name} — David E. Gregory Christian Academy`}
                className="w-12 h-12 rounded-full object-cover bg-white ring-1 ring-background/20"
              />
              <span className="font-heading text-2xl font-700">{name}</span>
            </div>
            <p className="text-background/70 text-[15px] leading-relaxed max-w-sm mb-6">
              {description}
            </p>
            <div className="flex items-center gap-3">
              <a href={facebook} target="_blank" rel="noreferrer" className="grid place-items-center w-10 h-10 rounded-full border border-background/20 hover:bg-accent hover:border-accent transition-colors">
                <Facebook className="w-4.5 h-4.5" />
              </a>
              <a href={`mailto:${email}`} className="grid place-items-center w-10 h-10 rounded-full border border-background/20 hover:bg-accent hover:border-accent transition-colors">
                <Mail className="w-4.5 h-4.5" />
              </a>
              <a href={`tel:${phone.replace(/\s/g, "")}`} className="grid place-items-center w-10 h-10 rounded-full border border-background/20 hover:bg-accent hover:border-accent transition-colors">
                <Phone className="w-4.5 h-4.5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-heading text-base font-600 mb-4 text-accent">Engage</h4>
            <ul className="space-y-2.5 text-background/75 text-[15px]">
              <li><Link to="/children" className="hover:text-accent transition-colors">{navSponsor}</Link></li>
              <li><Link to="/catalog" className="hover:text-accent transition-colors">{navCatalog}</Link></li>
              <li><Link to="/donate" className="hover:text-accent transition-colors">{donateLabel}</Link></li>
              <li><Link to="/campaigns" className="hover:text-accent transition-colors">{navCampaigns} Campaigns</Link></li>
              <li><Link to="/campaigns/create" className="hover:text-accent transition-colors">Start a Campaign</Link></li>
              <li><Link to="/blog" className="hover:text-accent transition-colors">{getContent("brand.nav_blog")}</Link></li>
              <li><Link to="/gallery" className="hover:text-accent transition-colors">{getContent("brand.nav_gallery")}</Link></li>
              <li><Link to="/prayer-wall" className="hover:text-accent transition-colors">Prayer Wall</Link></li>
              <li><Link to="/volunteer" className="hover:text-accent transition-colors">Volunteer</Link></li>
              <li><Link to="/penpal" className="hover:text-accent transition-colors">PenPal Portal</Link></li>
              <li><Link to="/contact" className="hover:text-accent transition-colors">Contact Us</Link></li>
              <li><Link to="/portal" className="hover:text-accent transition-colors">{navPortal}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-base font-600 mb-4 text-accent">About</h4>
            <ul className="space-y-2.5 text-background/75 text-[15px]">
              <li><Link to="/about" className="hover:text-accent transition-colors">{navAbout}</Link></li>
              <li><Link to="/about#mission" className="hover:text-accent transition-colors">Mission & Values</Link></li>
              <li><Link to="/about#impact" className="hover:text-accent transition-colors">Our Impact</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-base font-600 mb-4 text-accent">Connect</h4>
            <ul className="space-y-2.5 text-background/75 text-[15px]">
              <li className="flex items-start gap-2"><MapPin className="w-4 h-4 mt-1 shrink-0" /> {address}</li>
              <li><a href={`tel:${phone.replace(/\s/g, "")}`} className="hover:text-accent transition-colors">{phone}</a></li>
              <li><a href={`mailto:${email}`} className="hover:text-accent transition-colors">{email}</a></li>
            </ul>
          </div>
        </div>

        <div className="mb-10">
          <NewsletterSignup variant="compact" />
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-background/15">
          <p className="text-background/55 text-sm">© {new Date().getFullYear()} {copyright}. All rights reserved.</p>
          <div className="flex items-center gap-5 text-background/55 text-sm">
            <Link to="/about" className="hover:text-accent transition-colors">Privacy</Link>
            <Link to="/about" className="hover:text-accent transition-colors">Terms</Link>
            <span className="font-hand text-accent text-base">made with love</span>
          </div>
        </div>
      </div>
    </footer>
  );
}