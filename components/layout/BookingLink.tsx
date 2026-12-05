import Link from "next/link";
import { Suspense } from "react";
import Avatar from "@/components/ui/Avatar";
import { getSiteTexts } from "@/lib/site-settings";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

async function AccountLink({ label, greeting }: { label: string; greeting: string }) {
  const button = <Link href="/citas" className="button-secondary shrink-0">{label}</Link>;
  if (!getSupabaseConfig()) return button;

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) return button;
  const { data: profile } = await supabase.from("profiles").select("full_name,email").eq("id", auth.claims.sub).maybeSingle();
  if (!profile) return button;

  const name = profile.full_name?.trim().split(/\s+/)[0] || profile.email.split("@")[0];
  return (
    <Link
      href="/citas"
      title={label}
      className="flex shrink-0 flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-xs font-medium text-ink hover:bg-slate-100"
    >
      <Avatar name={name} className="size-7 text-sm" />
      <span className="max-w-28 truncate">{greeting}, {name}</span>
    </Link>
  );
}

/** Button to book an appointment. Once signed in, it greets the customer by name. */
export default async function BookingLink() {
  const texts = await getSiteTexts();

  return (
    <Suspense fallback={<Link href="/citas" className="button-secondary shrink-0">{texts.nav_book}</Link>}>
      <AccountLink label={texts.nav_book} greeting={texts.booking_greeting} />
    </Suspense>
  );
}
