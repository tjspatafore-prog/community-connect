import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useSiteContent } from "@/hooks/useSiteContent";

export default function Navbar() {
  const { getContent } = useSiteContent();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  const logo = getContent("brand.logo");
  const name = getContent("brand.name");
  const tagline = getContent("brand.tagline");
  const donateLabel = getContent("brand.donate_label");

  const navLinks = [
    { label: getContent("brand.nav_sponsor"), to: "/children" },
    { label: getContent("brand.nav_catalog"), to: "/catalog" },
    { label: getContent("brand.nav_campaigns"), to: "/campaigns" },
    { label: getContent("brand.nav_blog"), to: "/blog" },
    { label: getContent("brand.nav_gallery"), to: "/gallery" },
    { label: "Prayer Wall", to: "/prayer-wall" },
    { label: "Volunteer", to: "/volunteer" },
    { label: "Contact", to: "/contact" },
    { label: getContent("brand.nav_about"), to: "/about" },
    { label: getContent("brand.nav_portal"), to: "/portal" },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled ? "bg-background/80 backdrop-blur-xl shadow-[0_1px_30px_-15px_rgba(61,31,10,0.3)]" : "bg-transparent"}`
        }>

        <nav className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between h-20">
          <Link to="/" className="flex items-center gap-3 group text-4xl">
            <img
              src={logo}
              alt={`${name} — David E. Gregory Christian Academy`}
              className="w-11 h-11 rounded-full object-cover bg-white ring-1 ring-foreground/10 shadow-md transition-transform duration-300 group-hover:scale-110" />

            <span className="flex flex-col leading-none">
              <span className="font-heading font-700 text-foreground tracking-tight text-2xl">{name}</span>
              <span className="font-hand text-accent -mt-0.5 text-lg">{tagline}</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((l) =>
            <Link
              key={l.to}
              to={l.to}
              className="px-4 py-2 text-[15px] font-500 text-foreground/80 hover:text-accent transition-colors rounded-full hover:bg-secondary/60">

                {l.label}
              </Link>
            )}
            <Link to="/donate" className="btn-warm ml-3 !py-2.5 !px-6 !text-[15px]">
              {donateLabel}
            </Link>
          </div>

          <button
            className="md:hidden grid place-items-center w-11 h-11 rounded-full hover:bg-secondary/60"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu">

            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </nav>
      </header>

      {/* Full-screen overlay menu */}
      <div
        className={`fixed inset-0 z-40 md:hidden transition-all duration-500 ${
        menuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`
        }>

        <div className="absolute inset-0 bg-background/95 backdrop-blur-2xl pt-28 px-8 flex flex-col">
          {navLinks.map((l, i) =>
          <Link
            key={l.to}
            to={l.to}
            className="font-heading text-4xl sm:text-5xl font-500 text-foreground py-4 border-b border-border/40 animate-fade-up"
            style={{ animationDelay: `${i * 70}ms` }}>

              {l.label}
            </Link>
          )}
          <Link to="/donate" className="btn-warm mt-8 w-full !text-lg animate-fade-up" style={{ animationDelay: "240ms" }}>
            {donateLabel}
          </Link>
          <Link to="/children" className="btn-outline-warm mt-3 w-full !text-lg animate-fade-up" style={{ animationDelay: "320ms" }}>
            {getContent("brand.nav_sponsor")}
          </Link>
        </div>
      </div>
    </>);

}