import "server-only";
import { dayKey, formatDay, formatTimeRange } from "@/lib/appointments/schedule";
import { getConfiguredSiteUrl } from "@/lib/site-url";

type AppointmentEmail = {
  id: string;
  service_title: string;
  starts_at: string;
  ends_at: string;
  time_zone: string;
  customer_name: string;
  customer_email: string;
};

const messages = {
  requested: {
    subject: "Solicitud de cita recibida",
    body: "Registramos tu solicitud. Te avisaremos cuando el horario quede confirmado.",
  },
  confirmed: {
    subject: "Cita confirmada",
    body: "Tu cita está confirmada. Te esperamos en el horario indicado.",
  },
  cancelled: {
    subject: "Cita cancelada",
    body: "Tu cita fue cancelada. Puedes agendar otro horario cuando quieras.",
  },
} as const;

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]!);
}

/** Returns whether the email provider accepted the message. */
export async function sendAppointmentEmail(
  event: keyof typeof messages,
  appointment: AppointmentEmail,
): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  if (!apiKey || !from) return false;

  const { subject, body } = messages[event];
  const day = formatDay(dayKey(appointment.starts_at, appointment.time_zone));
  const time = `${formatTimeRange(appointment)} (${appointment.time_zone})`;
  const origin = getConfiguredSiteUrl()?.origin;
  const detailsUrl = origin ? `${origin}/citas/${appointment.id}` : "";
  const html = `
    <div style="background:#f5f7fa;padding:32px 16px;font-family:Arial,sans-serif;color:#111827">
      <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:28px">
        <p style="margin:0 0 24px;font-weight:600">Johnny Grefa · Asesoría Tecnológica</p>
        <h1 style="margin:0 0 12px;font-size:22px">${subject}</h1>
        <p style="margin:0 0 20px;line-height:1.6">Hola, ${escapeHtml(appointment.customer_name)}. ${body}</p>
        <div style="border-left:3px solid #0369a1;padding:4px 0 4px 16px;line-height:1.7">
          <strong>${escapeHtml(appointment.service_title)}</strong><br>${day}<br>${escapeHtml(time)}
        </div>
        ${detailsUrl ? `<p style="margin:24px 0 0"><a href="${escapeHtml(detailsUrl)}" style="color:#0369a1;font-weight:600">Ver la cita</a></p>` : ""}
      </div>
    </div>`;
  const text = [
    `Hola, ${appointment.customer_name}. ${body}`,
    appointment.service_title,
    day,
    time,
    detailsUrl,
  ].filter(Boolean).join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `appointment-${event}/${appointment.id}/${Date.parse(appointment.starts_at)}`,
      },
      body: JSON.stringify({
        from,
        to: [appointment.customer_email],
        subject: `${subject}: ${appointment.service_title.replace(/[\r\n]/g, " ").slice(0, 100)}`,
        html,
        text,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) console.error(`Appointment email failed. Resend HTTP status: ${response.status}.`);
    return response.ok;
  } catch {
    console.error("Appointment email failed due to a network or timeout error.");
    return false;
  }
}
