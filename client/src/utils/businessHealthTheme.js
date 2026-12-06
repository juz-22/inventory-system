export const BUSINESS_HEALTH_THEMES = {
  neutral: {
    gradient: "from-slate-950 via-slate-900 to-slate-950",
    accent: "bg-slate-600",
    glow: "rgba(148, 163, 184, 0.06)",
    ring: "border-slate-500",
    text: "text-slate-300",
    fill: "bg-slate-500",
    iconBackground: "bg-slate-500/20",
    hover: "hover:border-slate-500",
    label: "Not enough data",
  },
  healthy: {
    gradient: "from-emerald-950 via-slate-900 to-slate-950",
    accent: "bg-emerald-500",
    glow: "rgba(16, 185, 129, 0.10)",
    ring: "border-emerald-500",
    text: "text-emerald-400",
    fill: "bg-emerald-500",
    iconBackground: "bg-emerald-500/20",
    hover: "hover:border-emerald-500",
    label: "Healthy",
  },
  caution: {
    gradient: "from-amber-950 via-slate-900 to-slate-950",
    accent: "bg-amber-500",
    glow: "rgba(245, 158, 11, 0.10)",
    ring: "border-amber-500",
    text: "text-amber-400",
    fill: "bg-amber-500",
    iconBackground: "bg-amber-500/20",
    hover: "hover:border-amber-500",
    label: "Caution",
  },
  critical: {
    gradient: "from-rose-950 via-slate-900 to-slate-950",
    accent: "bg-rose-500",
    glow: "rgba(244, 63, 94, 0.10)",
    ring: "border-rose-500",
    text: "text-rose-400",
    fill: "bg-rose-500",
    iconBackground: "bg-rose-500/20",
    hover: "hover:border-rose-500",
    label: "Critical",
  },
};

export function getBusinessHealthLevel(score) {
  if (!Number.isFinite(score)) return "neutral";
  if (score >= 80) return "healthy";
  if (score >= 50) return "caution";
  return "critical";
}
