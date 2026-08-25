import React from "react";
import { Link } from "react-router-dom";
import { Facebook, Mail, Phone, MapPin } from "lucide-react";

const LOGO_URL = "https://media.base44.com/images/public/6a72773b82427ce221f0dbca/bc3480a6c_RaisingaKingdomGeneration1.png";

export default function Footer({ totalRaised = 0, sponsorCount = 0 }) {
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
                src={LOGO_URL}
                alt="DEGCA — David E. Gregory Christian Academy"
                className="w-12 h-12 rounded-full object-cover bg-white ring-1 ring-background/20"
              />
              <span className="font-heading text-2xl font-700">DEGCA</span>
            </div>
            <p className="text-background/70 text-[15px] leading-relaxed max-w-sm mb-6">
              The David E. Gregory Christian Academy (DEGCA) helps children discover and maximize their God-given potential — with your support, we give them more than a fighting chance.
            </p>
            <div className="flex items-center gap-3">
              <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" className="grid place-items-center w-10 h-10 rounded-full border border-background/20 hover:bg-accent hover:border-accent transition-colors">
                <Facebook className="w-4.5 h-4.5" />
              </a>
              <a href="mailto:hello@degca.org" className="grid place-items-center w-10 h-10 rounded-full border border-background/20 hover:bg-accent hover:border-accent transition-colors">
                <Mail className="w-4.5 h-4.5" />
              </a>
              <a href="tel:+233204312693" className="grid place-items-center w-10 h-10 rounded-full border border-background/20 hover:bg-accent hover:border-accent transition-colors">
                <Phone className="w-4.5 h-4.5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-heading text-base font-600 mb-4 text-accent">Engage</h4>
            <ul className="space-y-2.5 text-background/75 text-[15px]">
              <li><Link to="/children" className="hover:text-accent transition-colors">Sponsor a Child</Link></li>
              <li><Link to="/catalog" className="hover:text-accent transition-colors">Gift Catalog</Link></li>
              <li><Link to="/donate" className="hover:text-accent transition-colors">Give Once</Link></li>
              <li><Link to="/campaigns" className="hover:text-accent transition-colors">Fundraising Campaigns</Link></li>
              <li><Link to="/campaigns/create" className="hover:text-accent transition-colors">Start a Campaign</Link></li>
              <li><Link to="/portal" className="hover:text-accent transition-colors">Sponsor Portal</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-base font-600 mb-4 text-accent">About</h4>
            <ul className="space-y-2.5 text-background/75 text-[15px]">
              <li><Link to="/about" className="hover:text-accent transition-colors">Our Story</Link></li>
              <li><Link to="/about#mission" className="hover:text-accent transition-colors">Mission & Values</Link></li>
              <li><Link to="/about#impact" className="hover:text-accent transition-colors">Our Impact</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading text-base font-600 mb-4 text-accent">Connect</h4>
            <ul className="space-y-2.5 text-background/75 text-[15px]">
              <li className="flex items-start gap-2"><MapPin className="w-4 h-4 mt-1 shrink-0" /> Kasoa, Ghana</li>
              <li><a href="tel:+233204312693" className="hover:text-accent transition-colors">+233 20 431 2693</a></li>
              <li><a href="mailto:hello@degca.org" className="hover:text-accent transition-colors">hello@degca.org</a></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 border-t border-background/15">
          <p className="text-background/55 text-sm">© {new Date().getFullYear()} David E. Gregory Christian Academy. All rights reserved.</p>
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