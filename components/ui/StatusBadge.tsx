import type { ReactNode } from "react";

const tones = {
  waiting: "bg-amber-100 text-amber-800",
  positive: "bg-emerald-100 text-emerald-800",
  neutral: "bg-slate-100 text-slate-700",
} as const;

const waiting = ["PENDING", "PENDIENTE", "NUEVO", "EN_REVISION"];
const positive = ["CONFIRMED", "ACTIVE", "PUBLISHED", "EN_PROCESO", "VERIFIED"];

export default function StatusBadge({ status, children }: { status: string; children: ReactNode }) {
  const tone = waiting.includes(status) ? "waiting" : positive.includes(status) ? "positive" : "neutral";
  return (
    <span className={`inline-flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-medium ${tones[tone]}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}
