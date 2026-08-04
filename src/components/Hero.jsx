import React from "react";
import { Link } from "react-router-dom";
import { Heart, ArrowRight } from "lucide-react";
import { Image } from "@/components/ui/image";

export default function Hero({ heroImage, raised = 0, sponsors = 0, childrenCount = 0 }) {
  return (
    <section className="relative min-h-[100svh] w-full overflow-hidden bg-foreground">
      <div className="absolute inset-0">
        <Image
          src={heroImage}
          alt="A joyful child full of potential"
          fittingType="fill"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/30 to-foreground/20" />
        <div className="absolute inset-0 sun-leak opacity-60" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 flex flex-col justify-end min-h-[100svh] pt-32 pb-40 sm:pb-32">
        <p className="font-hand text-accent text-2xl sm:text-3xl mb-3 animate-fade-up">a living tapestry of impact</p>
        <h1 className="font-heading text-background text-[2.75rem] sm:text-7xl lg:text-[6.5rem] font-400 leading-[0.95] tracking-tight max-w-4xl text-balance animate-fade-up" style={{ animationDelay: "80ms" }}>
          Raising a<br />
          <span className="italic font-300">Kingdom</span> Generation
        </h1>
        <p className="text-background/85 text-lg sm:text-xl mt-7 max-w-xl leading-relaxed animate-fade-up" style={{ animationDelay: "160ms" }}>
          We help children discover and maximize their God-given potential. With your support, we give them more than a fighting chance.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-9 animate-fade-up" style={{ animationDelay: "240ms" }}>
          <Link to="/children" className="btn-warm !text-[17px] !px-8 !py-4">
            <Heart className="w-5 h-5 fill-current" /> Sponsor a Child
          </Link>
          <Link to="/donate" className="btn-outline-warm !text-[17px] !px-8 !py-4 !border-background/40 !text-background hover:!bg-background hover:!text-foreground">
            Donate Now <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>

      {/* floating impact stats */}
      <div className="absolute bottom-0 inset-x-0 z-10 hidden sm:block">
        <div className="max-w-7xl mx-auto px-8 pb-8">
          <div className="glass-card rounded-full px-8 py-4 flex items-center gap-8 text-background w-fit ml-auto">
            <Stat label="Raised" value={`$${new Intl.NumberFormat("en-US").format(Math.round(raised))}`} />
            <Divider />
            <Stat label="Sponsors" value={sponsors} />
            <Divider />
            <Stat label="Children" value={childrenCount} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value }) {
  return (
    <div className="flex flex-col leading-none">
      <span className="font-heading text-xl font-700">{value}</span>
      <span className="text-[11px] uppercase tracking-wider opacity-70 mt-1">{label}</span>
    </div>
  );
}
function Divider() { return <span className="w-px h-8 bg-background/25" />; }