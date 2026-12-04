import "server-only";
import { createECDH, createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { sendNotification, WebPushError } from "web-push";
import { getConfiguredSiteUrl } from "@/lib/site-url";
import { requireSupabaseConfig } from "@/lib/supabase/config";
import type { Database } from "@/types/database";

/** Null until VAPID_PRIVATE_KEY is set and the site runs on HTTPS. */
export function getPushConfig() {
  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim();
  const site = getConfiguredSiteUrl();
  if (!privateKey || site?.protocol !== "https:") return null;
  const keys = createECDH("prime256v1");
  keys.setPrivateKey(privateKey, "base64url");
  return {
    subject: site.origin,
    publicKey: keys.getPublicKey("base64url"),
    privateKey,
    secret: createHash("sha256").update(privateKey).digest("hex"),
  };
}

/** Shows a notification on every device where an administrator turned them on. */
export async function notifyAdmins(notification: { title: string; body: string; url: string }) {
  try {
    const config = getPushConfig();
    if (!config) return;
    const { url, publishableKey } = requireSupabaseConfig();
    const supabase = createClient<Database>(url, publishableKey, { auth: { persistSession: false } });
    const { data, error } = await supabase.rpc("admin_push_subscriptions", { p_secret: config.secret });
    if (error) throw error;

    const { subject, publicKey, privateKey } = config;
    await Promise.all(data.map(({ endpoint, p256dh, auth }) =>
      sendNotification({ endpoint, keys: { p256dh, auth } }, JSON.stringify(notification), {
        vapidDetails: { subject, publicKey, privateKey },
        urgency: "high",
        timeout: 8000,
      }).catch((reason: unknown) => {
        const status = reason instanceof WebPushError ? reason.statusCode : "NETWORK";
        // 404 and 410: the device turned notifications off.
        if (status !== 404 && status !== 410) console.error(`Push notification failed. Status: ${status}.`);
      }),
    ));
  } catch (error) {
    const code = error && typeof error === "object" && "code" in error ? error.code : "UNKNOWN";
    console.error(`Unable to send push notifications. Code: ${code}.`);
  }
}
