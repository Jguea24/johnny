import { io } from "next/cache";
import Link from "next/link";
import { formatDay, formatTime, groupByDay } from "@/lib/appointments/schedule";
import { getSiteTexts } from "@/lib/site-settings";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

const daysShown = 3;
const timesShown = 5;

async function getNextSlots() {
  if (!getSupabaseConfig()) return [];
  await io();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("appointment_slots")
    .select("starts_at,ends_at,time_zone")
    .eq("active", true)
    .gt("starts_at", new Date().toISOString())
    .order("starts_at")
    .limit(200);
  if (error) console.error(`Unable to load the next free hours. Supabase code: ${error.code}.`);
  // Several services can offer the same hour.
  return [...new Map((data ?? []).map((slot) => [slot.starts_at, slot])).values()];
}

export default async function NextSlots() {
  const days = groupByDay(await getNextSlots()).slice(0, daysShown);
  if (!days.length) return null;
  const texts = await getSiteTexts();

  return (
    <section aria-labelledby="next-slots" className="bg-amber-100">
      <div className="page-container section-space grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
        <div className="reveal-left">
          <h2 id="next-slots" className="section-title">{texts.slots_title}</h2>
          <p className="mt-4 max-w-md text-lg leading-8 text-slate-700">
            {texts.slots_text}
          </p>
          <Link href="/citas/agendar" className="button-primary mt-6">{texts.book}</Link>
        </div>
        <ol className="divide-y divide-amber-300 border-y border-amber-300">
          {days.map(([day, slots]) => (
            <li key={day} className="reveal py-5 sm:flex sm:items-center sm:gap-6">
              <p className="mb-3 font-medium text-ink sm:mb-0 sm:w-52 sm:shrink-0">{formatDay(day)}</p>
              <ul className="flex flex-wrap items-center gap-2">
                {slots.slice(0, timesShown).map((slot) => (
                  <li key={slot.starts_at}>
                    <Link
                      href="/citas/agendar"
                      className="flex min-h-11 items-center rounded-lg border border-amber-300 bg-white px-4 font-medium tabular-nums text-slate-800 transition-colors hover:border-blue-600 hover:text-blue-700"
                    >
                      {formatTime(slot.starts_at, slot.time_zone)}
                    </Link>
                  </li>
                ))}
                {slots.length > timesShown ? (
                  <li className="px-2 text-sm text-slate-700">y {slots.length - timesShown} más</li>
                ) : null}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
