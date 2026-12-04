"use client";

import { useState } from "react";
import { addDays, formatDay, formatTime, groupByDay, type SlotOption } from "@/lib/appointments/schedule";

const weekdays = ["L", "M", "M", "J", "V", "S", "D"];
const monthButtons = [
  { label: "Mes anterior", offset: -1, path: "m12 5-5 5 5 5" },
  { label: "Mes siguiente", offset: 1, path: "m8 5 5 5-5 5" },
];

function shiftMonth(month: string, offset: number) {
  const date = new Date(`${month}-01T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + offset);
  return date.toISOString().slice(0, 7);
}

function monthDays(month: string) {
  const days: string[] = [];
  for (let day = `${month}-01`; day.startsWith(month); day = addDays(day, 1)) days.push(day);
  return days;
}

/** Requires at least one slot. */
export default function SlotPicker({
  slots,
  value,
  onChange,
}: {
  slots: SlotOption[];
  value: string;
  onChange: (slotId: string) => void;
}) {
  const [chosenDay, setChosenDay] = useState("");
  const [chosenMonth, setChosenMonth] = useState("");
  const days = new Map(groupByDay(slots));
  const keys = [...days.keys()];
  const day = days.has(chosenDay) ? chosenDay : keys[0];
  const firstMonth = keys[0].slice(0, 7);
  const lastMonth = keys[keys.length - 1].slice(0, 7);
  const month = chosenMonth >= firstMonth && chosenMonth <= lastMonth ? chosenMonth : firstMonth;
  const dates = monthDays(month);
  const leadingDays = (new Date(`${dates[0]}T00:00:00Z`).getUTCDay() + 6) % 7;

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] md:gap-8">
      <div>
        <div className="mb-3 flex items-center justify-between">
          <p className="font-medium text-slate-900" aria-live="polite">
            {formatDay(dates[0], { month: "long", year: "numeric" })}
          </p>
          <div className="flex gap-1">
            {monthButtons.map((button) => (
              <button
                key={button.label}
                type="button"
                aria-label={button.label}
                disabled={month === (button.offset < 0 ? firstMonth : lastMonth)}
                onClick={() => setChosenMonth(shiftMonth(month, button.offset))}
                className="grid size-11 place-items-center rounded-lg text-slate-700 hover:bg-slate-100"
              >
                <svg viewBox="0 0 20 20" aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d={button.path} />
                </svg>
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-sm">
          {weekdays.map((label, index) => (
            <span key={index} aria-hidden="true" className="pb-1 text-xs text-slate-500">{label}</span>
          ))}
          {dates.map((date, index) => {
            const count = days.get(date)?.length ?? 0;
            const selected = date === day;
            return (
              <button
                key={date}
                type="button"
                disabled={!count}
                aria-pressed={selected}
                aria-label={`${formatDay(date)}, ${count || "sin"} horas disponibles`}
                onClick={() => {
                  setChosenDay(date);
                  onChange("");
                }}
                style={index === 0 ? { gridColumnStart: leadingDays + 1 } : undefined}
                className={`h-11 rounded-lg tabular-nums transition-colors ${
                  selected
                    ? "bg-blue-600 font-medium text-white"
                    : count
                      ? "bg-blue-50 font-medium text-blue-800 hover:bg-blue-100"
                      : "text-slate-500"
                }`}
              >
                {Number(date.slice(8))}
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <p className="mb-3 flex min-h-11 items-center font-medium text-slate-900">{formatDay(day)}</p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-3">
          {days.get(day)?.map((slot) => (
            <button
              key={slot.id}
              type="button"
              aria-pressed={slot.id === value}
              onClick={() => onChange(slot.id)}
              className={`h-11 rounded-lg border text-sm font-medium tabular-nums transition-colors ${
                slot.id === value
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-slate-300 bg-white text-slate-900 hover:border-blue-600 hover:text-blue-700"
              }`}
            >
              {formatTime(slot.starts_at, slot.time_zone)}
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-slate-500">Hora de Ecuador</p>
      </div>
    </div>
  );
}
