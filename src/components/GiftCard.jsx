import React from "react";
import { Link } from "react-router-dom";
import { Heart, Star, AlertCircle } from "lucide-react";
import { Image } from "@/components/ui/image";
import { formatCurrency } from "@/lib/impact";

export default function GiftCard({ gift, index = 0 }) {
  return (
    <Link
      to={`/catalog/${gift.id}`}
      className="group block animate-fade-up"
      style={{ animationDelay: `${(index % 8) * 60}ms` }}
    >
      <div className="relative overflow-hidden rounded-[1.75rem] bg-card border border-border shadow-[0_20px_50px_-25px_rgba(61,31,10,0.35)] transition-all duration-500 group-hover:shadow-[0_30px_70px_-20px_rgba(230,126,34,0.4)] group-hover:-translate-y-1">
        <div className="aspect-[4/3] overflow-hidden">
          <Image
            src={gift.image_url}
            alt={gift.title}
            fittingType="fill"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </div>

        {gift.badge && gift.badge !== "none" && (
          <div
            className={`absolute top-4 left-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-700 uppercase tracking-wider ${
              gift.badge === "most_needed"
                ? "bg-accent text-accent-foreground"
                : "bg-olive text-olive-foreground"
            }`}
          >
            {gift.badge === "most_needed" ? <AlertCircle className="w-3.5 h-3.5" /> : <Star className="w-3.5 h-3.5" />}
            {gift.badge === "most_needed" ? "Most Needed" : "Popular"}
          </div>
        )}

        <div className="p-6">
          <span className="inline-block px-2.5 py-1 rounded-full bg-secondary text-muted-foreground text-xs font-600 mb-3">
            {gift.category}
          </span>
          <h3 className="font-heading text-xl font-600 leading-tight mb-2">{gift.title}</h3>
          <p className="text-muted-foreground text-sm leading-relaxed line-clamp-2 mb-4">{gift.description}</p>
          <div className="flex items-center justify-between">
            <span className="font-heading text-2xl font-700 text-foreground">{formatCurrency(gift.price)}</span>
            <span className="inline-flex items-center gap-1.5 text-sm font-600 text-accent group-hover:gap-2.5 transition-all">
              <Heart className="w-4 h-4 fill-current" /> Give
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}