"use server";

import {
  isAuthApiError,
  isAuthRetryableFetchError,
} from "@supabase/supabase-js";
import { z } from "zod";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedProfileRole } from "@/lib/auth/identity";
import { getAuthenticatedDestination, getSafeNextPath } from "@/lib/auth/redirects";
import {
  isContactSubmissionConfigured,
  getContactSubmissionConfigurationIssues,
  protectContactSubmission,
} from "@/lib/contact/server";
import { submitContactToGoogleAppsScript } from "@/lib/contact/google-apps-script";
import { getConfiguredSiteUrl } from "@/lib/site-url";
import { createServiceRoleClient } from "@/lib/supabase/service-role";
import type { Database } from "@/types/database";

export type AuthActionState = {
  error?: string;
  success?: string;
  /** Account that still has to enter its verification code. */
  verifyEmail?: string;
  /** What the person typed, so an error does not empty the form. */
  fields?: { fullName?: string; email?: string };
};

const credentialsSchema = z.object({
  email: z.string().trim().email("Escribe un correo electrónico válido.").max(254),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres.").max(72),
});

const registrationSchema = credentialsSchema.extend({
  fullName: z.string().trim().min(2, "Escribe tu nombre.").max(120),
  passwordConfirm: z.string(),
}).refine((values) => values.password === values.passwordConfirm, {
  path: ["passwordConfirm"],
  message: "Las contraseñas no coinciden.",
});

const recoverySchema = z.object({
  email: z.string().trim().email("Escribe un correo electrónico válido.").max(254),
});

const verificationSchema = recoverySchema.extend({
  code: z.string().transform((code) => code.replace(/\s/g, ""))
    .pipe(z.string().regex(/^\d{6,10}$/, "Escribe el código completo, solo con números.")),
});

const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Escribe tu nombre.").max(120),
  phone: z.string().trim().max(40, "El teléfono es demasiado largo."),
  avatarUrl: z.union([
    z.literal(""),
    z.string().trim().url("Escribe una URL de imagen válida.").max(2048),
  ]),
});

const contactSchema = z.object({
  name: z.string().trim().min(2, "Escribe tu nombre.").max(120),
  email: z.string().trim().email("Escribe un correo válido.").max(254),
  phone: z.string().trim().max(40, "El teléfono es demasiado largo."),
  subject: z.string().trim().min(3, "El asunto debe tener al menos 3 caracteres.").max(160),
  message: z.string().trim().min(10, "El mensaje debe tener al menos 10 caracteres.").max(5000),
  website: z.string().max(200),
  captchaToken: z.string().trim().max(2048).optional(),
});

const serviceRequestSchema = z.object({
  serviceId: z.union([
    z.literal(""),
    z.string().uuid("El servicio seleccionado no es válido."),
  ]),
  name: z.string().trim().min(2, "Escribe tu nombre.").max(120),
  email: z.string().trim().email("Escribe un correo válido.").max(254),
  phone: z.string().trim().max(40, "El teléfono es demasiado largo."),
  company: z.string().trim().max(160, "El nombre de empresa es demasiado largo."),
  description: z.string().trim().min(20, "Describe tu necesidad con al menos 20 caracteres.").max(5000),
  budget: z.union([
    z.literal(""),
    z.string().regex(/^\d{1,10}(?:\.\d{1,2})?$/, "Escribe un presupuesto válido."),
  ]),
});

function getValue(formData: FormData, name: string): FormDataEntryValue | null {
  return formData.get(name);
}

function getText(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

async function getConfiguredSiteOrigin(): Promise<string> {
  const url = getConfiguredSiteUrl();
  if (!url) {
    throw new Error(
      "NEXT_PUBLIC_SITE_URL must be a valid HTTPS origin (HTTP localhost is allowed only in development).",
    );
  }
  return url.origin;
}

function getSignupConfirmationUrl(origin: string): string {
  return new URL("/auth/callback?next=%2Fperfil", origin).toString();
}

function signupError(error: { code?: string; name?: string }): string {
  switch (error.code) {
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Se pidieron demasiados códigos. Espera unos minutos e inténtalo de nuevo.";
    case "weak_password":
      return "Elige una contraseña más segura, con letras y números.";
    case "email_address_invalid":
      return "Ese correo no es válido. Revísalo e inténtalo de nuevo.";
    case "user_already_exists":
    case "email_exists":
      return "Ya existe una cuenta con ese correo. Inicia sesión.";
    case "signup_disabled":
      return "El registro está cerrado en este momento.";
  }
  if (error.name === "AuthRetryableFetchError") {
    return "No hay conexión con el servicio de cuentas. Inténtalo en unos minutos.";
  }
  return "No pudimos enviar el código a ese correo. Inténtalo más tarde o escríbenos por WhatsApp.";
}

function logAuthEmailError(operation: string, error: { code?: string; status?: number }) {
  console.error(
    `Supabase Auth ${operation} failed. Code: ${error.code ?? "UNKNOWN"}; status: ${error.status ?? "unknown"}.`,
  );
}

/** Takes a person who just signed in to the page they wanted. */
async function openAccount(
  supabase: Awaited<ReturnType<typeof createClient>>,
  formData: FormData,
): Promise<AuthActionState> {
  const identity = await getAuthenticatedProfileRole(supabase);
  if (identity.status === "unauthenticated") {
    return {
      error:
        "El inicio de sesión se aceptó, pero el servidor no pudo leer la sesión. Inténtalo nuevamente.",
    };
  }
  if (identity.status === "claims-error") {
    return {
      error:
        "No se pudo verificar la sesión después de iniciar sesión. Inténtalo nuevamente.",
    };
  }
  if (identity.status === "connection-error") {
    return {
      error: "No se pudo conectar con Supabase para verificar la sesión. Inténtalo más tarde.",
    };
  }
  if (identity.status === "profile-missing") {
    return {
      error:
        "La sesión se inició, pero tu perfil no existe. Contacta al administrador del sitio.",
    };
  }
  if (identity.status === "profile-error") {
    return {
      error:
        "La sesión se inició, pero no se pudo verificar tu perfil. Inténtalo más tarde.",
    };
  }

  const nextPath = getSafeNextPath(getValue(formData, "next"));
  redirect(getAuthenticatedDestination(identity.role, nextPath));
}

export async function signInAction(
  _previous: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const fields = { email: getText(formData, "email") };
  const parsed = credentialsSchema.safeParse({
    email: fields.email,
    password: getValue(formData, "password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos.", fields };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email.toLowerCase(),
    password: parsed.data.password,
  });
  if (error) {
    if (isAuthRetryableFetchError(error)) {
      return {
        error: "No fue posible conectar con el servicio de autenticación. Inténtalo más tarde.",
        fields,
      };
    }
    if (isAuthApiError(error)) {
      if (error.code === "invalid_credentials") {
        return { error: "El correo o la contraseña son incorrectos.", fields };
      }
      if (error.code === "email_not_confirmed") {
        return { verifyEmail: parsed.data.email.toLowerCase() };
      }
      if (error.code === "over_request_rate_limit") {
        return {
          error: "Se realizaron demasiados intentos. Espera un momento e inténtalo de nuevo.",
          fields,
        };
      }
      console.error(
        `Supabase rejected sign-in. Code: ${error.code ?? "UNKNOWN"}; status: ${error.status}.`,
      );
      return {
        error: "El servicio de autenticación rechazó la solicitud. Inténtalo más tarde.",
      };
    }
    console.error(`Supabase sign-in failed. Error type: ${error.name}.`);
    return {
      error: "No se pudo completar el inicio de sesión. Inténtalo más tarde.",
    };
  }
  if (!data.session) {
    return {
      error:
        "Supabase aceptó el inicio de sesión, pero no devolvió una sesión. Inténtalo nuevamente.",
    };
  }

  return openAccount(supabase, formData);
}

export async function signUpAction(
  _previous: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const fields = { fullName: getText(formData, "full_name"), email: getText(formData, "email") };
  const parsed = registrationSchema.safeParse({
    ...fields,
    password: getValue(formData, "password"),
    passwordConfirm: getValue(formData, "password_confirm"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos.", fields };
  }

  let emailRedirectTo: string;
  try {
    const origin = await getConfiguredSiteOrigin();
    emailRedirectTo = getSignupConfirmationUrl(origin);
  } catch {
    return {
      error:
        "El registro no está configurado para este dominio. Define NEXT_PUBLIC_SITE_URL.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email.toLowerCase(),
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo,
    },
  });
  if (error) {
    logAuthEmailError("signup", error);
    return { error: signupError(error), fields };
  }
  if (data.session) return openAccount(supabase, formData);
  // Supabase answers the same for an email that already has an account, so nobody can find out who is registered.
  return { verifyEmail: parsed.data.email.toLowerCase() };
}

export async function verifySignupAction(
  _previous: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = verificationSchema.safeParse({
    email: getValue(formData, "email"),
    code: getText(formData, "code"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa el código." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({
    email: parsed.data.email.toLowerCase(),
    token: parsed.data.code,
    type: "email",
  });
  if (error) {
    logAuthEmailError("code verification", error);
    if (error.code === "otp_expired") {
      return { error: "El código no es correcto o ya caducó. Revísalo o pide otro." };
    }
    if (error.code === "over_request_rate_limit") {
      return { error: "Se realizaron demasiados intentos. Espera unos minutos." };
    }
    return { error: "No pudimos verificar el código. Inténtalo en unos minutos." };
  }
  return openAccount(supabase, formData);
}

export async function resendSignupConfirmationAction(
  _previous: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = recoverySchema.safeParse({
    email: getValue(formData, "email"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Escribe un correo válido." };
  }

  let emailRedirectTo: string;
  try {
    emailRedirectTo = getSignupConfirmationUrl(await getConfiguredSiteOrigin());
  } catch {
    return {
      error:
        "El reenvío no está configurado para este dominio. Define NEXT_PUBLIC_SITE_URL y añádelo a las URL permitidas de Supabase.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email: parsed.data.email.toLowerCase(),
    options: { emailRedirectTo },
  });
  if (error) {
    logAuthEmailError("confirmation resend", error);
    return { error: signupError(error) };
  }
  return { success: "Si tu cuenta está pendiente, te llegará un código nuevo. Usa siempre el último." };
}

export async function requestPasswordResetAction(
  _previous: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = recoverySchema.safeParse({
    email: getValue(formData, "email"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa tu correo." };
  }

  let redirectTo: string;
  try {
    const origin = await getConfiguredSiteOrigin();
    redirectTo = new URL(
      "/auth/callback?flow=reset&next=%2Frecuperar-contrasena",
      origin,
    ).toString();
  } catch {
    return {
      error:
        "La recuperación no está configurada para este dominio. Define NEXT_PUBLIC_SITE_URL.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email.toLowerCase(),
    { redirectTo },
  );
  if (error) {
    return {
      error: "No fue posible solicitar la recuperación. Inténtalo más tarde.",
    };
  }
  return {
    success:
      "Si existe una cuenta con ese correo, recibirás un enlace para restablecer la contraseña.",
  };
}

export async function updatePasswordAction(
  _previous: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = credentialsSchema
    .pick({ password: true })
    .safeParse({ password: getValue(formData, "password") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa la contraseña." };
  }

  const supabase = await createClient();
  const { data, error: claimsError } = await supabase.auth.getClaims();
  if (claimsError || !data?.claims?.sub) {
    return { error: "El enlace no es válido o ha caducado. Solicita otro." };
  }
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });
  if (error) {
    return { error: "No se pudo actualizar la contraseña. Solicita un enlace nuevo." };
  }
  redirect("/perfil");
}

export async function updateProfileAction(
  _previous: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = profileSchema.safeParse({
    fullName: getValue(formData, "full_name"),
    phone: getValue(formData, "phone") ?? "",
    avatarUrl: getValue(formData, "avatar_url") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos." };
  }

  const supabase = await createClient();
  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (claimsError || typeof userId !== "string") {
    return { error: "Tu sesión no es válida. Inicia sesión nuevamente." };
  }

  const { data, error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      phone: parsed.data.phone || null,
      avatar_url: parsed.data.avatarUrl || null,
    })
    .eq("id", userId)
    .select("id")
    .maybeSingle();
  if (error) {
    console.error(`Unable to update own profile. Supabase code: ${error.code}`);
    return {
      error:
        "No se pudo guardar el perfil. La política profiles_update_own_or_admin debe permitir actualizar únicamente la fila cuyo id coincide con auth.uid().",
    };
  }
  if (!data) {
    return {
      error:
        "No se actualizó ningún perfil. Revisa que profiles_update_own_or_admin permita tu propia fila y que exista el perfil creado por el trigger de Auth.",
    };
  }
  return { success: "Tu perfil se actualizó correctamente." };
}

/** Makes the message available in the administration panel. */
async function saveContactMessage(
  message: Database["public"]["Tables"]["contact_messages"]["Insert"],
): Promise<boolean> {
  const supabase = createServiceRoleClient();
  if (!supabase) return false;
  const { error } = await supabase.from("contact_messages").insert(message);
  if (error) console.error(`Unable to save contact message. Supabase code: ${error.code}`);
  return !error;
}

export async function sendContactMessageAction(
  _previous: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = contactSchema.safeParse({
    name: getValue(formData, "name"),
    email: getValue(formData, "email"),
    phone: getValue(formData, "phone") ?? "",
    subject: getValue(formData, "subject"),
    message: getValue(formData, "message"),
    website: getValue(formData, "website") ?? "",
    captchaToken: getValue(formData, "cf-turnstile-response") ?? undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos del formulario." };
  }
  if (parsed.data.website) {
    return { success: "Gracias. Tu mensaje fue recibido." };
  }
  if (!isContactSubmissionConfigured()) {
    console.error(
      `Contact form configuration is incomplete. Missing or invalid settings: ${getContactSubmissionConfigurationIssues().join(", ")}.`,
    );
    return {
      error:
        "El formulario no está configurado por completo. Contacta al administrador del sitio.",
    };
  }

  const protection = await protectContactSubmission(parsed.data.captchaToken ?? "");
  if (protection === "invalid-captcha") {
    return {
      error: "Completa de nuevo la verificación de seguridad e inténtalo otra vez.",
    };
  }
  if (protection === "rate-limited") {
    return {
      error:
        "Se alcanzó el límite temporal de envíos desde esta conexión. Inténtalo más tarde.",
    };
  }
  if (protection === "unavailable") {
    return {
      error:
        "No se pudo conectar con los servicios de protección del formulario. Inténtalo más tarde.",
    };
  }
  if (protection === "configuration-error") {
    return {
      error:
        "La configuración de seguridad del formulario no es válida. Contacta al administrador del sitio.",
    };
  }

  const message = {
    name: parsed.data.name,
    email: parsed.data.email.toLowerCase(),
    phone: parsed.data.phone,
    subject: parsed.data.subject,
    message: parsed.data.message,
  };
  const [forwarded, saved] = await Promise.all([
    submitContactToGoogleAppsScript(message),
    saveContactMessage(message),
  ]);
  if (!forwarded && !saved) {
    return {
      error: "No se pudo enviar el mensaje. Inténtalo nuevamente más tarde.",
    };
  }

  return { success: "Gracias. Tu mensaje fue enviado correctamente." };
}

export async function createServiceRequestAction(
  _previous: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = serviceRequestSchema.safeParse({
    serviceId: getValue(formData, "service_id") ?? "",
    name: getValue(formData, "name"),
    email: getValue(formData, "email"),
    phone: getValue(formData, "phone") ?? "",
    company: getValue(formData, "company") ?? "",
    description: getValue(formData, "description"),
    budget: getValue(formData, "budget") ?? "",
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Revisa los datos de la solicitud." };
  }

  const supabase = await createClient();
  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;
  if (claimsError || typeof userId !== "string") {
    return {
      error: "Inicia sesión para enviar una solicitud de servicio.",
    };
  }

  const serviceId = parsed.data.serviceId || null;
  if (serviceId) {
    const { data: service, error: serviceError } = await supabase
      .from("services")
      .select("id")
      .eq("id", serviceId)
      .eq("status", "ACTIVE")
      .maybeSingle();
    if (serviceError || !service) {
      return {
        error: "El servicio ya no está disponible. Actualiza la página e inténtalo de nuevo.",
      };
    }
  }

  const budget = parsed.data.budget ? Number(parsed.data.budget) : null;
  if (budget !== null && (!Number.isFinite(budget) || budget < 0 || budget > 9999999999.99)) {
    return { error: "El presupuesto indicado no es válido." };
  }

  const { error } = await supabase.from("service_requests").insert({
    user_id: userId,
    service_id: serviceId,
    name: parsed.data.name,
    email: parsed.data.email.toLowerCase(),
    phone: parsed.data.phone || null,
    company: parsed.data.company || null,
    description: parsed.data.description,
    budget,
    status: "PENDIENTE",
    priority: "NORMAL",
  });
  if (error) {
    console.error(`Unable to create service request. Supabase code: ${error.code}`);
    return {
      error:
        "No se pudo guardar la solicitud. Verifica que las políticas service_requests_create_own y service_requests_read_own_or_admin permitan crear una fila propia.",
    };
  }
  return { success: "Tu solicitud fue enviada. Puedes consultar su estado en Mis solicitudes." };
}

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) {
    console.error(`Unable to sign out. Supabase code: ${error.code}`);
    redirect("/perfil?error=signout");
  }
  redirect("/");
}
