import React from "react";
import { Link } from "react-router-dom";
import { Heart, ArrowRight, Sparkles } from "lucide-react";
import DonationWidget from "@/components/DonationWidget";

export default function Donate() {
  return (
    <div className="bg-background">
      <section className="pt-36 pb-16 paper-grain">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 text-center">
          <p className="font-hand text-accent text-2xl mb-2">give a gift of impact</p>
          <h1 className="font-heading text-5xl sm:text-7xl font-400 leading-[1] text-balance max-w-3xl mx-auto">
            Every gift is a <span className="italic">seed</span> of hope.
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-2xl mx-auto mt-6">A one-time gift fuels meals, medical care, books, and clean water for children who need it most. 100% Goes to expanding the Kingdom through DEGCA.

          </p>
        </div>
      </section>

      <section className="pb-32">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <div className="grid lg:grid-cols-[1.1fr_1fr] gap-10 lg:gap-14 items-start">
            <div className="order-2 lg:order-1">
              <div className="rounded-[1.75rem] bg-secondary/40 p-8 sm:p-10 border border-border">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-accent/12 text-accent text-sm font-600 mb-5">
                  <Sparkles className="w-4 h-4" /> Where your gift goes
                </span>
                <ul className="space-y-4 text-[15.5px] leading-relaxed text-foreground/85">
                  <li><span className="font-700 text-accent">$10</span> — feeds a child nutritious meals for a week.</li>
                  <li><span className="font-700 text-accent">$50</span> — stocks a classroom with books & supplies.</li>
                  <li><span className="font-700 text-accent">$100</span> — a full medical checkup for five children.</li>
                  <li><span className="font-700 text-accent">$250</span> — helps build safe, stable classroom facilities.</li>
                </ul>
                <div className="mt-8 pt-6 border-t border-border">
                  <p className="font-hand text-accent text-xl mb-1">prefer to sponsor?</p>
                  <Link to="/children" className="inline-flex items-center gap-2 font-600 text-foreground hover:text-accent transition-colors group">
                    Meet the children <ArrowRight className="w-4.5 h-4.5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>

              <div className="mt-6 rounded-[1.75rem] bg-foreground text-background p-8 sm:p-10">
                <Heart className="w-8 h-8 text-accent fill-current mb-4" />
                <p className="font-heading text-2xl leading-snug italic mb-3">
                  "We give them more than a fighting chance."
                </p>
                <p className="text-background/70 text-sm">— David E. Gregory, Founder</p>
              </div>
            </div>

            <div className="order-1 lg:order-2" id="give">
              <DonationWidget
                amount={50}
                presetAmounts={[25, 50, 100, 250]}
                type="donation"
                frequencyOptions={["one_time"]}
                ctaLabel="Give Now" />
              
            </div>
          </div>
        </div>
      </section>
    </div>);

}