import type { ReactNode } from "react";

const tones = {
  waiting: "bg-amber-50 text-amber-800",
  positive: "bg-emerald-50 text-emerald-800",
  neutral: "bg-slate-100 text-slate-700",
} as const;

const waiting = ["PENDING", "PENDIENTE", "NUEVO", "EN_REVISION"];
const positive = ["CONFIRMED", "ACTIVE", "PUBLISHED", "EN_PROCESO"];

export default function StatusBadge({ status, children }: { status: string; children: ReactNode }) {
  const tone = waiting.includes(status) ? "waiting" : positive.includes(status) ? "positive" : "neutral";
  return (
    <span className={`inline-flex h-6 shrink-0 items-center rounded-md px-2 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}
