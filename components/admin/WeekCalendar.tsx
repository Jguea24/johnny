import { addDays, formatDay, formatTime, groupByDay } from "@/lib/appointments/schedule";
import type { Database } from "@/types/database";

type Appointment = Pick<
  Database["public"]["Tables"]["appointments"]["Row"],
  "id" | "service_title" | "starts_at" | "ends_at" | "time_zone" | "status" | "customer_name"
>;

export default function WeekCalendar({ today, appointments }: { today: string; appointments: Appointment[] }) {
  const days = new Map(groupByDay(appointments));
  const week = Array.from({ length: 7 }, (_, index) => addDays(today, index));

  return (
    <ol className="grid md:grid-cols-7 md:divide-x md:divide-slate-200">
      {week.map((day) => (
        <li key={day} className="flex min-w-0 gap-4 border-t border-slate-200 p-3 md:min-h-64 md:flex-col md:gap-3 md:border-t-0">
          <p className="w-14 shrink-0 text-sm md:w-auto">
            <span className={day === today ? "font-medium text-blue-600" : "text-slate-600"}>
              {day === today ? "Hoy" : formatDay(day, { weekday: "short" })}
            </span>
            <span className="block text-xl font-medium tabular-nums text-slate-900">{Number(day.slice(8))}</span>
          </p>
          <ul className="min-w-0 flex-1 space-y-2">
            {days.get(day)?.map((item) => (
              <li
                key={item.id}
                className={`border-l-2 py-1 pl-2 text-sm ${
                  item.status === "CONFIRMED" ? "border-blue-600 bg-blue-50" : "border-amber-500 bg-amber-50"
                }`}
              >
                <span className="block font-medium tabular-nums text-slate-900">{formatTime(item.starts_at, item.time_zone)}</span>
                <span className="block truncate text-slate-700" title={`${item.customer_name}, ${item.service_title}`}>
                  {item.customer_name}
                </span>
                {item.status === "PENDING" ? <span className="block text-xs text-amber-800">Por confirmar</span> : null}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
