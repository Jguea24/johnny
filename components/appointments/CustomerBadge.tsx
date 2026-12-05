import Link from "next/link";
import Avatar from "@/components/ui/Avatar";
import { createClient } from "@/lib/supabase/server";

/** Shows who is signed in, with a link to the profile. Phones have no room for it. */
export default async function CustomerBadge() {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth) return null;
  const { data: profile } = await supabase.from("profiles").select("full_name,email").eq("id", auth.claims.sub).maybeSingle();
  if (!profile) return null;

  const name = profile.full_name?.trim() || profile.email;
  return (
    <Link href="/perfil" className="hidden h-11 items-center gap-2 rounded-lg px-2 text-sm font-medium text-slate-900 hover:bg-slate-100 md:flex">
      <Avatar name={name} />
      <span className="max-w-40 truncate">{name}</span>
    </Link>
  );
}
