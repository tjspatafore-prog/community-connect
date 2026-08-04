import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Image as ImageIcon, Upload, Sparkles, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";

const categories = ["Education", "Health", "Nutrition", "Facilities", "Emergency", "Community"];

export default function CreateCampaign() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    description: "",
    story: "",
    image_url: "",
    goal_amount: 5000,
    organizer_name: "",
    organizer_message: "",
    deadline: "",
    category: "Education",
  });
  const [status, setStatus] = useState("idle"); // idle | saving | done | error
  const [error, setError] = useState("");

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      set("image_url", file_url);
    } catch (err) {
      setError("Couldn't upload the image. Try a different file.");
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.title.trim() || !form.description.trim() || !form.organizer_name.trim() || !form.image_url) {
      setError("Please complete the title, description, your name, and add an image.");
      return;
    }
    setStatus("saving");
    try {
      const created = await base44.entities.Campaign.create({
        ...form,
        goal_amount: Number(form.goal_amount) || 1000,
        raised_amount: 0,
        status: "active",
      });
      setStatus("done");
      setTimeout(() => navigate(`/campaigns/${created.id}`), 1500);
    } catch (err) {
      setError("Something went wrong creating your campaign. Please try again.");
      setStatus("idle");
    }
  };

  if (status === "done") {
    return (
      <div className="min-h-screen grid place-items-center bg-background pt-24 px-6 text-center">
        <div className="animate-fade-in">
          <div className="grid place-items-center w-20 h-20 rounded-full bg-olive/15 text-olive mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h1 className="font-heading text-4xl font-400 mb-3">Your campaign is live!</h1>
          <p className="text-muted-foreground">Taking you to your campaign page…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background">
      <div className="pt-28 px-5 sm:px-8">
        <div className="max-w-3xl mx-auto">
          <Link to="/campaigns" className="inline-flex items-center gap-2 text-sm font-600 text-muted-foreground hover:text-accent transition-colors">
            <ArrowLeft className="w-4.5 h-4.5" /> All campaigns
          </Link>
        </div>
      </div>

      <section className="pt-8 pb-32">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <div className="text-center mb-12">
            <p className="font-hand text-accent text-2xl mb-2">become a catalyst</p>
            <h1 className="font-heading text-4xl sm:text-5xl font-400 leading-tight text-balance">
              Start a <span className="italic">fundraising</span> campaign.
            </h1>
            <p className="text-muted-foreground text-lg mt-4 max-w-xl mx-auto">
              Rally your community around a cause you love. Every dollar goes directly to the children.
            </p>
          </div>

          <form onSubmit={submit} className="space-y-6">
            {/* image upload */}
            <Field label="Campaign image" hint="A warm, hopeful photo draws people in.">
              <label className="group block">
                <div className={`relative rounded-[1.5rem] border-2 border-dashed transition-colors overflow-hidden ${form.image_url ? "border-accent" : "border-border hover:border-accent/50"}`}>
                  {form.image_url ? (
                    <div className="aspect-[16/9]">
                      <img src={form.image_url} alt="campaign" className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="aspect-[16/9] grid place-items-center text-center p-8 bg-secondary/30">
                      <div>
                        <ImageIcon className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
                        <p className="font-600 text-foreground mb-1">Upload an image</p>
                        <p className="text-sm text-muted-foreground">JPG or PNG · click to browse</p>
                      </div>
                    </div>
                  )}
                  <input type="file" accept="image/*" onChange={onFile} className="absolute inset-0 opacity-0 cursor-pointer" />
                </div>
              </label>
            </Field>

            <Field label="Campaign title">
              <input
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
                placeholder="e.g. Books for 50 Brilliant Minds"
                className="input-warm"
              />
            </Field>

            <Field label="Short description" hint="One or two sentences shown on the campaign card.">
              <textarea
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                rows={2}
                placeholder="What will this campaign make possible?"
                className="input-warm resize-none"
              />
            </Field>

            <div className="grid sm:grid-cols-2 gap-6">
              <Field label="Funding goal (USD)">
                <input
                  type="number"
                  min="100"
                  value={form.goal_amount}
                  onChange={(e) => set("goal_amount", e.target.value)}
                  className="input-warm"
                />
              </Field>
              <Field label="Deadline">
                <input
                  type="date"
                  value={form.deadline}
                  onChange={(e) => set("deadline", e.target.value)}
                  className="input-warm"
                />
              </Field>
            </div>

            <Field label="Category">
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => set("category", c)}
                    className={`px-4 py-2 rounded-full text-sm font-600 transition-all ${
                      form.category === c ? "bg-accent text-accent-foreground shadow" : "bg-secondary hover:bg-secondary/70"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </Field>

            <Field label="Your story" hint="Why are you fundraising? Tell it from the heart.">
              <textarea
                value={form.story}
                onChange={(e) => set("story", e.target.value)}
                rows={5}
                placeholder="Share why this matters to you…"
                className="input-warm resize-none"
              />
            </Field>

            <div className="grid sm:grid-cols-2 gap-6">
              <Field label="Your name">
                <input
                  value={form.organizer_name}
                  onChange={(e) => set("organizer_name", e.target.value)}
                  placeholder="Displayed as the organizer"
                  className="input-warm"
                />
              </Field>
              <Field label="A message to donors (optional)">
                <input
                  value={form.organizer_message}
                  onChange={(e) => set("organizer_message", e.target.value)}
                  placeholder="A short thank-you"
                  className="input-warm"
                />
              </Field>
            </div>

            {error && (
              <p className="text-destructive text-sm bg-destructive/10 px-4 py-3 rounded-2xl">{error}</p>
            )}

            <button type="submit" disabled={status === "saving"} className="btn-warm w-full !text-lg disabled:opacity-60">
              {status === "saving" ? "Publishing…" : (<>Launch Campaign <Sparkles className="w-5 h-5" /></>)}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

function Field({ label, hint, children }) {
  return (
    <div>
      <label className="block font-600 text-[15px] mb-1.5 text-foreground">{label}</label>
      {hint && <p className="text-sm text-muted-foreground mb-3">{hint}</p>}
      {children}
    </div>
  );
}