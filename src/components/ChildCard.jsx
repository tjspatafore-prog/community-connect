import React from "react";
import { Link } from "react-router-dom";
import { Heart, CheckCircle2, Clock } from "lucide-react";
import { Image } from "@/components/ui/image";

export default function ChildCard({ child, index = 0 }) {
  const sponsored = child.is_sponsored;
  const waitingDays = child.created_date
    ? Math.max(0, Math.floor((Date.now() - new Date(child.created_date).getTime()) / 86400000))
    : 0;
  return (
    <Link
      to={`/children/${child.id}`}
      className="group relative block animate-fade-up"
      style={{ animationDelay: `${(index % 8) * 60}ms` }}
    >
      <div className="relative overflow-hidden rounded-[1.75rem] bg-secondary shadow-[0_20px_50px_-25px_rgba(61,31,10,0.4)] transition-all duration-500 group-hover:shadow-[0_30px_70px_-20px_rgba(230,126,34,0.4)]">
        <div className="aspect-[3/4] overflow-hidden">
          <Image
            src={child.photo_url}
            alt={child.name}
            fittingType="fill"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </div>

        {/* gradient veil */}
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/10 to-transparent" />

        {sponsored ? (
          <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-olive text-olive-foreground text-xs font-700 uppercase tracking-wider">
            <CheckCircle2 className="w-3.5 h-3.5" /> Sponsored
          </div>
        ) : (
          <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-background/90 text-foreground text-xs font-700 uppercase tracking-wider backdrop-blur-sm">
            <Clock className="w-3.5 h-3.5 text-accent" /> Waiting {waitingDays}d
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 p-6 text-background">
          <p className="font-hand text-accent text-lg mb-1 opacity-0 -translate-y-1 transition-all duration-500 group-hover:opacity-100 group-hover:translate-y-0">
            Wait til you see what {child.name.split(" ")[0]} can do.
          </p>
          <h3 className="font-heading text-2xl font-600 leading-tight">{child.name}</h3>
          <p className="text-background/75 text-sm mt-1">
            {child.age} yrs · {child.location || "Ghana"}
          </p>
          <p className="text-background/80 text-[13px] mt-2.5 line-clamp-2 italic">"{child.dream || child.bio}"</p>
          <span className={`mt-4 inline-flex items-center gap-2 text-sm font-600 transition-colors ${sponsored ? "text-background/50" : "text-accent"}`}>
            {sponsored ? "Fully supported" : (
              <>
                <Heart className="w-4 h-4 fill-current" /> Sponsor for ${child.sponsorship_amount || 39}/mo
              </>
            )}
          </span>
        </div>
      </div>
    </Link>
  );
}