import React from "react";
import { Link } from "react-router-dom";
import { Heart, ArrowRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useSiteContent } from "@/hooks/useSiteContent";
import { renderRich } from "@/lib/contentRegistry";

export default function Hero({ raised = 0, sponsors = 0, childrenCount = 0 }) {
  const { getContent } = useSiteContent();
  return (
    <section className="relative min-h-[100svh] w-full overflow-hidden bg-foreground">
      <div className="absolute inset-0">
        <Image
          src={getContent("home.hero.image")}
          alt="A joyful child full of potential"
          fittingType="fill"
          className="w-full h-full object-cover" />

        <div className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/30 to-foreground/20" />
        <div className="absolute inset-0 sun-leak opacity-60" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 flex flex-col justify-end min-h-[100svh] pt-32 pb-40 sm:pb-32">
        <p className="font-hand text-accent text-2xl sm:text-3xl mb-3 animate-fade-up">{getContent("home.hero.eyebrow")}</p>
        <h1 className="font-heading text-background text-[2.75rem] sm:text-7xl lg:text-[6.5rem] font-400 leading-[0.95] tracking-tight max-w-4xl text-balance animate-fade-up" style={{ animationDelay: "80ms" }}>
          {renderRich(getContent("home.hero.title"))}
        </h1>
        <p className="text-background/85 text-lg sm:text-xl mt-7 max-w-xl leading-relaxed animate-fade-up" style={{ animationDelay: "160ms" }}>
          {getContent("home.hero.subtitle")}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-9 animate-fade-up" style={{ animationDelay: "240ms" }}>
          <Link to={getContent("home.hero.cta1_link")} className="btn-warm !text-[17px] !px-8 !py-4">
            <Heart className="w-5 h-5 fill-current" /> {getContent("home.hero.cta1_label")}
          </Link>
          <Link to={getContent("home.hero.cta2_link")} className="btn-outline-warm !text-[17px] !px-8 !py-4 !border-background/40 !text-background hover:!bg-background hover:!text-foreground">
            {getContent("home.hero.cta2_label")} <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>

      {/* floating impact stats */}
      <div className="absolute bottom-0 inset-x-0 z-10 hidden sm:block">
        <div className="max-w-7xl mx-auto px-8 pb-8">
          <div className="glass-card rounded-full px-8 py-4 flex items-center gap-8 text-background w-fit ml-auto">
            <Stat label={getContent("home.hero.stat_raised")} value={`$${new Intl.NumberFormat("en-US").format(Math.round(raised))}`} />
            <Divider />
            <Stat label={getContent("home.hero.stat_sponsors")} value={sponsors} />
            <Divider />
            <Stat label={getContent("home.hero.stat_children")} value={childrenCount} />
          </div>
        </div>
      </div>
    </section>);

}

function Stat({ label, value }) {
  return (
    <div className="flex flex-col leading-none">
      <span className="font-heading text-xl font-700">{value}</span>
      <span className="text-[11px] uppercase tracking-wider opacity-70 mt-1">{label}</span>
    </div>);

}
function Divider() {return <span className="w-px h-8 bg-background/25" />;}