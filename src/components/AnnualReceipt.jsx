import React, { useEffect, useState } from "react";
import { Loader2, Printer, X } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { formatCurrency } from "@/lib/impact";

export default function AnnualReceipt({ email, sponsorName, onClose }) {
  const [loading, setLoading] = useState(true);
  const [byYear, setByYear] = useState({});

  useEffect(() => {
    (async () => {
      try {
        const all = await base44.entities.Donation.list("-created_date", 500);
        const mine = all.filter((d) => d.donor_email?.toLowerCase() === email?.toLowerCase());
        const map = {};
        mine.forEach((d) => {
          const y = new Date(d.created_date).getFullYear();
          if (!map[y]) map[y] = { total: 0, count: 0, items: [] };
          map[y].total += d.amount || 0;
          map[y].count += 1;
          map[y].items.push(d);
        });
        setByYear(map);
      } catch (e) {}
      setLoading(false);
    })();
  }, [email]);

  const years = Object.keys(byYear).sort((a, b) => b - a);

  return (
    <div className="fixed inset-0 z-50 bg-foreground/60 backdrop-blur-sm grid place-items-center p-4 animate-fade-in" onClick={onClose}>
      <div className="bg-background rounded-[1.75rem] shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-6 border-b border-border sticky top-0 bg-background rounded-t-[1.75rem] z-10">
          <h2 className="font-heading text-2xl font-600">Your giving summary</h2>
          <div className="flex items-center gap-2">
            <button onClick={() => window.print()} className="btn-warm !py-2.5 !px-5 !text-sm">
              <Printer className="w-4 h-4" /> Print / Save PDF
            </button>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-secondary"><X className="w-5 h-5" /></button>
          </div>
        </div>

        <div className="p-6 sm:p-8 print:p-0">
          {loading ? (
            <div className="py-16 grid place-items-center"><Loader2 className="w-7 h-7 animate-spin text-accent" /></div>
          ) : years.length === 0 ? (
            <div className="text-center py-16">
              <p className="font-heading text-xl mb-2">No gifts recorded yet.</p>
              <p className="text-muted-foreground text-sm">Your contributions will appear here for tax-time summaries.</p>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="text-center pb-6 border-b border-border print:block">
                <img src="https://media.base44.com/images/public/6a72773b82427ce221f0dbca/bc3480a6c_RaisingaKingdomGeneration1.png" alt="DEGCA" className="w-16 h-16 rounded-full mx-auto mb-3" />
                <h3 className="font-heading text-2xl font-700">David E. Gregory Christian Academy</h3>
                <p className="text-muted-foreground text-sm">Charitable Giving Statement</p>
                <p className="text-sm mt-2">{sponsorName || email}</p>
              </div>
              {years.map((y) => (
                <div key={y} className="rounded-2xl border border-border p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-heading text-xl font-600">{y}</h4>
                    <span className="font-heading text-2xl font-700 text-accent">{formatCurrency(byYear[y].total)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-3">{byYear[y].count} gift{byYear[y].count !== 1 ? "s" : ""} · tax-deductible to the extent allowed by law</p>
                  <div className="space-y-2">
                    {byYear[y].items.map((d) => (
                      <div key={d.id} className="flex items-center justify-between text-sm py-1.5 border-t border-border/50">
                        <div>
                          <span className="font-600">{formatCurrency(d.amount)}</span>
                          <span className="text-muted-foreground ml-2">{d.type === "sponsorship" ? "Sponsorship" : d.type === "gift" ? "Gift" : d.type === "campaign" ? "Campaign gift" : "Donation"}</span>
                          {d.frequency === "monthly" && <span className="text-muted-foreground"> · monthly</span>}
                        </div>
                        <span className="text-muted-foreground text-xs">{new Date(d.created_date).toLocaleDateString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <p className="text-center text-xs text-muted-foreground print:text-black">
                Thank you for helping children discover and maximize their God-given potential. This statement serves as your annual giving record.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}