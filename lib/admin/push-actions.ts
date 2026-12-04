"use server";

import { z } from "zod";
import { requireAdmin } from "@/lib/auth/identity";
import { getPushConfig } from "@/lib/push";

const subscriptionSchema = z.object({
  endpoint: z.url({ protocol: /^https$/ }).max(2048),
  keys: z.object({ p256dh: z.string().min(1).max(200), auth: z.string().min(1).max(100) }),
});

/** Returns whether this device will receive the notices. */
export async function savePushSubscription(subscription: unknown): Promise<boolean> {
  const { supabase, profile } = await requireAdmin();
  const input = subscriptionSchema.safeParse(subscription);
  const config = getPushConfig();
  if (!input.success || !config) return false;

  const { error } = await supabase.from("push_subscriptions").upsert({
    endpoint: input.data.endpoint,
    ...input.data.keys,
    user_id: profile.id,
    server_secret: config.secret,
  });
  if (error) console.error(`Unable to save push subscription. Supabase code: ${error.code}.`);
  return !error;
}

export async function deletePushSubscription(endpoint: string): Promise<void> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("push_subscriptions").delete().eq("endpoint", String(endpoint));
  if (error) console.error(`Unable to delete push subscription. Supabase code: ${error.code}.`);
}
