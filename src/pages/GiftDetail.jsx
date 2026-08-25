import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Gift } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import GiftWidget from "@/components/GiftWidget";
import { formatCurrency } from "@/lib/impact";

export default function GiftDetail() {
  const { id } = useParams();
  const [gift, setGift] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const g = await base44.entities.Gift.get(id);
        setGift(g);
      } catch (e) {}
      setLoading(false);
    })();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-background pt-24">
        <div className="w-8 h-8 border-4 border-secondary border-t-accent rounded-full animate-spin" />
      </div>
    );
  }

  if (!gift) {
    return (
      <div className="min-h-screen grid place-items-center bg-background pt-24 text-center px-6">
        <div>
          <h1 className="font-heading text-4xl mb-4">We couldn't find this gift.</h1>
          <Link to="/catalog" className="btn-warm">Back to catalog</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background">
      <div className="pt-28 px-5 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <Link to="/catalog" className="inline-flex items-center gap-2 text-sm font-600 text-muted-foreground hover:text-accent transition-colors">
            <ArrowLeft className="w-4.5 h-4.5" /> All gifts
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-8 pb-24">
        <div className="grid lg:grid-cols-[1.4fr_1fr] gap-10 lg:gap-14">
          <div>
            <div className="overflow-hidden rounded-[1.75rem] shadow-[0_30px_70px_-30px_rgba(61,31,10,0.5)] mb-6">
              <div className="aspect-[16/10]">
                <Image src={gift.image_url} alt={gift.title} fittingType="fill" className="w-full h-full object-cover" />
              </div>
            </div>
            <span className="inline-block px-3.5 py-1.5 rounded-full bg-accent/12 text-accent text-sm font-600 mb-4">
              {gift.category}
            </span>
            <h1 className="font-heading text-4xl sm:text-5xl font-400 leading-tight mb-4 text-balance">{gift.title}</h1>
            <p className="text-muted-foreground text-lg leading-relaxed mb-6">{gift.description}</p>
            <div className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-secondary">
              <Gift className="w-5 h-5 text-accent" />
              <span className="font-heading text-2xl font-700">{formatCurrency(gift.price)}</span>
              <span className="text-muted-foreground text-sm">per gift</span>
            </div>
          </div>

          <div className="lg:sticky lg:top-24 lg:self-start">
            <GiftWidget gift={gift} />
          </div>
        </div>
      </div>
    </div>
  );
}