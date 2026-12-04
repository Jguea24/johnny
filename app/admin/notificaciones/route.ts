import { getPendingWork } from "@/lib/admin/notifications";
import { requireAdmin } from "@/lib/auth/identity";

/** Keeps the bell of the panel up to date. */
export async function GET() {
  const { supabase } = await requireAdmin();
  return Response.json(await getPendingWork(supabase), { headers: { "Cache-Control": "no-store" } });
}
