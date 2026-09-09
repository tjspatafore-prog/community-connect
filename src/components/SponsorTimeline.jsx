import React from "react";
import {
  Cake, GraduationCap, BookOpen, Heart, Award, Star,
  TrendingUp, Calendar, Sparkles,
} from "lucide-react";
const MILESTONE_ICONS = {
  birthday: Cake,
  graduation: GraduationCap,
  new_grade: BookOpen,
  health: Heart,
  achievement: Award,
  general: Star,
};

const MILESTONE_LABELS = {
  birthday: "Birthday",
  graduation: "Graduation",
  new_grade: "New Grade",
  health: "Health Update",
  achievement: "Achievement",
  general: "Milestone",
};

function fmt(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

const celebrate = () => {
  import("canvas-confetti")
    .then((mod) => {
      mod.default({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.8 },
        colors: ["#E67E22", "#4A5D23", "#8B4513", "#FDFBF7"],
        disableForReducedMotion: true,
      });
    })
    .catch(() => {});
};

export default function SponsorTimeline({ updates = [], progress = [], onPrayerClick }) {
  const events = [
    ...updates.map((u) => ({
      id: u.id,
      kind: u.is_milestone ? "milestone" : "update",
      date: u.posted_date || u.created_date,
      data: u,
    })),
    ...progress.map((p) => ({
      id: p.id,
      kind: "progress",
      date: p.recorded_date,
      data: p,
    })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  if (events.length === 0) {
    return (
      <p className="mt-5 text-muted-foreground text-sm">
        No updates yet — check back soon for news from your child.
      </p>
    );
  }

  return (
    <div className="mt-5">
      <p className="text-xs uppercase tracking-wider text-muted-foreground font-600 mb-4 flex items-center gap-1.5">
        <Calendar className="w-3.5 h-3.5" /> Sponsorship Timeline
      </p>
      <div className="relative pl-6">
        <div className="absolute left-2 top-2 bottom-2 w-px bg-border" />
        <div className="space-y-5">
          {events.map((event) => (
            <TimelineEvent key={event.id} event={event} onPrayerClick={onPrayerClick} />
          ))}
        </div>
      </div>
    </div>
  );
}

function TimelineEvent({ event, onPrayerClick }) {
  const { kind, date, data } = event;

  if (kind === "milestone") {
    const Icon = MILESTONE_ICONS[data.milestone_type] || Star;
    const label = MILESTONE_LABELS[data.milestone_type] || "Milestone";
    return (
      <div className="relative">
        <span className="absolute -left-[1.4rem] grid place-items-center w-7 h-7 rounded-full bg-accent text-accent-foreground shadow-md">
          <Icon className="w-3.5 h-3.5" />
        </span>
        <div className="rounded-2xl bg-gradient-to-br from-accent/10 to-olive/8 border border-accent/25 p-5">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent/15 text-accent text-[10px] font-700 uppercase tracking-wider">
              <Sparkles className="w-3 h-3" /> {label}
            </span>
            <span className="text-xs text-muted-foreground">{fmt(date)}</span>
          </div>
          {data.title && <p className="font-heading text-lg font-600 mb-1">{data.title}</p>}
          <p className="text-[14px] leading-relaxed text-foreground/80">{data.body}</p>
          {data.photo_url && (
            <img src={data.photo_url} alt="" className="mt-3 rounded-xl w-full max-h-48 object-cover" />
          )}
          {data.video_url && <VideoBlock src={data.video_url} />}
          <button
            onClick={celebrate}
            className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-accent text-accent-foreground text-xs font-700 hover:opacity-90 transition-opacity"
          >
            <Sparkles className="w-3.5 h-3.5" /> Celebrate
          </button>
          {data.prayer_request && (
            <PrayerRequestCard body={data.prayer_request} onClick={onPrayerClick} />
          )}
        </div>
      </div>
    );
  }

  if (kind === "progress") {
    return (
      <div className="relative">
        <span className="absolute -left-[1.15rem] grid place-items-center w-5 h-5 rounded-full bg-olive/15 text-olive border-2 border-card">
          <TrendingUp className="w-2.5 h-2.5" />
        </span>
        <div className="rounded-2xl bg-secondary/40 p-4">
          <p className="text-xs text-muted-foreground font-600 mb-2">{fmt(date)}</p>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
            {data.grade_level && <span>Grade: <span className="font-700">{data.grade_level}</span></span>}
            {data.health_status && <span>Health: <span className="font-700">{data.health_status}</span></span>}
            {data.goal && <span>Goal: <span className="font-600">{data.goal}</span></span>}
          </div>
          {data.academic_note && <p className="text-[13px] text-foreground/70 mt-1.5">{data.academic_note}</p>}
          {data.achievement && (
            <p className="text-[13px] text-accent font-600 mt-1.5 flex items-center gap-1">
              <Award className="w-3.5 h-3.5" /> {data.achievement}
            </p>
          )}
        </div>
      </div>
    );
  }

  // Regular update
  return (
    <div className="relative">
      <span className="absolute -left-[1.15rem] w-3 h-3 rounded-full bg-accent border-2 border-card top-2" />
      <div className="rounded-2xl bg-secondary/50 p-4 border-l-3 border-accent/40">
        <div className="flex items-center justify-between gap-2 mb-1">
          <p className="font-600 text-sm">{data.title || "News from DEGCA"}</p>
          <span className="text-xs text-muted-foreground shrink-0">{fmt(date)}</span>
        </div>
        <p className="text-[14px] leading-relaxed text-foreground/80">{data.body}</p>
        {data.photo_url && (
          <img src={data.photo_url} alt="" className="mt-3 rounded-xl w-full max-h-48 object-cover" />
        )}
        {data.video_url && <VideoBlock src={data.video_url} />}
        {data.prayer_request && (
          <PrayerRequestCard body={data.prayer_request} onClick={onPrayerClick} />
        )}
      </div>
    </div>
  );
}

function VideoBlock({ src }) {
  // YouTube embed
  const ytMatch = src.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/);
  if (ytMatch) {
    return (
      <div className="mt-3 rounded-xl overflow-hidden aspect-video">
        <iframe
          src={`https://www.youtube.com/embed/${ytMatch[1]}`}
          title="Video update"
          className="w-full h-full"
          allowFullScreen
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        />
      </div>
    );
  }
  // Direct video file
  return (
    <video src={src} controls playsInline className="mt-3 rounded-xl w-full max-h-48 object-cover" />
  );
}

function PrayerRequestCard({ body, onClick }) {
  return (
    <div className="mt-3 rounded-xl bg-olive/8 border border-olive/20 p-3">
      <p className="text-xs font-700 text-olive uppercase tracking-wider mb-1">🙏 Prayer request</p>
      <p className="text-[14px] leading-relaxed text-foreground/85">{body}</p>
      {onClick && (
        <button
          onClick={onClick}
          className="inline-flex items-center gap-1.5 text-sm font-600 text-olive hover:gap-2.5 transition-all mt-2"
        >
          <Heart className="w-4 h-4" /> Send a prayer / note
        </button>
      )}
    </div>
  );
}