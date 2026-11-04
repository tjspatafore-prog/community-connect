export const CATEGORY_OPTIONS = [
  { value: "general", label: "General Contact", chip: "bg-secondary text-foreground" },
  { value: "volunteer", label: "Volunteer", chip: "bg-accent/15 text-accent" },
  { value: "penpal", label: "PenPal", chip: "bg-olive/15 text-olive" },
  { value: "prayer_warrior", label: "Prayer Warrior", chip: "bg-accent/10 text-foreground" },
  { value: "sponsor", label: "Sponsorship", chip: "bg-olive/10 text-olive" },
  { value: "update_request", label: "Update Request", chip: "bg-secondary text-muted-foreground" },
  { value: "other", label: "Other", chip: "bg-secondary text-muted-foreground" },
];

export const STATUS_OPTIONS = [
  { value: "new", label: "New", chip: "bg-accent/15 text-accent" },
  { value: "open", label: "Open", chip: "bg-secondary text-foreground" },
  { value: "waiting", label: "Waiting on them", chip: "bg-olive/15 text-olive" },
  { value: "closed", label: "Closed", chip: "bg-secondary text-muted-foreground" },
];

export function categoryLabel(value) {
  return CATEGORY_OPTIONS.find((c) => c.value === value)?.label || "Message";
}

export function categoryChip(value) {
  return CATEGORY_OPTIONS.find((c) => c.value === value)?.chip || "bg-secondary text-foreground";
}

export function statusChip(value) {
  return STATUS_OPTIONS.find((s) => s.value === value)?.chip || "bg-secondary text-foreground";
}

export function daysWaiting(iso) {
  if (!iso) return 0;
  const then = new Date(iso).getTime();
  if (isNaN(then)) return 0;
  return Math.floor((Date.now() - then) / 86400000);
}

export function timeAgo(iso) {
  if (!iso) return "";
  const then = new Date(iso).getTime();
  if (isNaN(then)) return "";
  const mins = Math.round((Date.now() - then) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}