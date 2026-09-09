import React, { useEffect, useState, useRef } from "react";
import { Heart, Users, Baby, Utensils } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { formatCurrency } from "@/lib/impact";

function useCountUp(target, duration, start) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start || !target) return;
    let raf;
    const startTime = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (progress < 1) raf = requestAnimationFrame(tick);
      else setValue(target);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, start]);
  return value;
}

function useInView(ref) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref]);
  return inView;
}

function Counter({ icon: Icon, value, format, label, start, prefix = "", suffix = "" }) {
  const animated = useCountUp(value, 1800, start);
  const display = format ? format(animated) : Math.round(animated).toLocaleString();
  return (
    <div className="text-center">
      <div className="grid place-items-center w-14 h-14 rounded-2xl bg-accent/12 text-accent mx-auto mb-4">
        <Icon className="w-7 h-7" />
      </div>
      <div className="font-heading text-4xl sm:text-5xl font-700 text-foreground leading-none">
        {prefix}{display}{suffix}
      </div>
      <div className="text-sm text-muted-foreground uppercase tracking-wider mt-2.5 font-600">{label}</div>
    </div>
  );
}

export default function ImpactCounters() {
  const ref = useRef(null);
  const inView = useInView(ref);
  const [stats, setStats] = useState({ raised: 0, children: 0, sponsors: 0, meals: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [donations, children, sponsorships] = await Promise.all([
          base44.entities.Donation.list("-created_date", 200),
          base44.entities.Child.list("-created_date", 500),
          base44.entities.Sponsorship.filter({ status: "active" }, "-created_date", 500),
        ]);
        const raised = donations.reduce((s, d) => s + (d.amount || 0), 0);
        const childCount = children.length;
        const sponsorCount = sponsorships.length;
        // 2 meals per school day × 180 school days per child
        const meals = childCount * 2 * 180;
        setStats({ raised, children: childCount, sponsors: sponsorCount, meals });
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  return (
    <section ref={ref} className="py-24 sm:py-32 bg-foreground text-background relative overflow-hidden">
      <div className="absolute inset-0 sun-leak opacity-30" />
      <div className="relative max-w-6xl mx-auto px-5 sm:px-8">
        <div className="text-center mb-16">
          <p className="font-hand text-accent text-2xl mb-2">our impact together</p>
          <h2 className="font-heading text-4xl sm:text-5xl font-400 leading-tight text-balance">
            Every gift creates <em className="text-accent not-italic font-500">real change</em>.
          </h2>
          <p className="text-background/60 text-lg mt-4 max-w-2xl mx-auto">
            These numbers represent real children, real meals, and real futures — made possible by people like you.
          </p>
        </div>
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="text-center">
                <div className="w-14 h-14 rounded-2xl bg-background/10 mx-auto mb-4 animate-pulse" />
                <div className="h-10 w-20 bg-background/10 rounded-lg mx-auto animate-pulse" />
                <div className="h-4 w-24 bg-background/5 rounded mx-auto mt-3 animate-pulse" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-12">
            <Counter icon={Heart} value={stats.raised} start={inView} format={(v) => formatCurrency(v)} label="Total Raised" />
            <Counter icon={Baby} value={stats.children} start={inView} label="Children Supported" />
            <Counter icon={Users} value={stats.sponsors} start={inView} label="Active Sponsors" />
            <Counter icon={Utensils} value={stats.meals} start={inView} label="Meals Served / Year" />
          </div>
        )}
      </div>
    </section>
  );
}