import "server-only";
import { createTransport } from "nodemailer";
import { dayKey, formatDay, formatTimeRange } from "@/lib/appointments/schedule";
import { notifyAdmins } from "@/lib/push";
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

type Email = {
  to: string;
  subject: string;
  heading: string;
  intro: string;
  details: string[];
  link: { path: string; label: string };
  replyTo?: string;
  idempotencyKey?: string;
};

type Message = { to: string; replyTo?: string; subject: string; html: string; text: string };

/** Gmail writes to anyone. Resend needs a verified domain for that. */
async function sendWithGmail(user: string, pass: string, message: Message) {
  const gmail = createTransport({
    service: "gmail",
    auth: { user, pass },
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 8000,
  });
  await gmail.sendMail({ ...message, from: { name: "Johnny Grefa", address: user } });
}

async function sendWithResend(apiKey: string, from: string, { replyTo, ...message }: Message, idempotencyKey?: string) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
    },
    body: JSON.stringify({ ...message, from, reply_to: replyTo }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw Object.assign(new Error("Resend rejected the email."), { code: `HTTP ${response.status}` });
}

/** Returns whether the email provider accepted the message. */
async function sendEmail({ to, subject, heading, intro, details, link, replyTo, idempotencyKey }: Email): Promise<boolean> {
  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();

  const origin = getConfiguredSiteUrl()?.origin;
  const url = origin ? `${origin}${link.path}` : "";
  const [title, ...lines] = details.map(escapeHtml);
  const html = `
    <div style="background:#f5f7fa;padding:32px 16px;font-family:Arial,sans-serif;color:#111827">
      <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:28px">
        <p style="margin:0 0 24px;font-weight:600">Johnny Grefa · Asesoría Tecnológica</p>
        <h1 style="margin:0 0 12px;font-size:22px">${escapeHtml(heading)}</h1>
        <p style="margin:0 0 20px;line-height:1.6">${escapeHtml(intro)}</p>
        <div style="border-left:3px solid #0369a1;padding:4px 0 4px 16px;line-height:1.7">
          <strong>${title}</strong><br>${lines.join("<br>")}
        </div>
        ${url ? `<p style="margin:24px 0 0"><a href="${escapeHtml(url)}" style="color:#0369a1;font-weight:600">${escapeHtml(link.label)}</a></p>` : ""}
      </div>
    </div>`;

  const message = {
    to,
    replyTo,
    subject: subject.replace(/[\r\n]/g, " ").slice(0, 150),
    html,
    text: [intro, ...details, url].filter(Boolean).join("\n"),
  };

  try {
    if (gmailUser && gmailPassword) await sendWithGmail(gmailUser, gmailPassword, message);
    else if (apiKey && from) await sendWithResend(apiKey, from, message, idempotencyKey);
    else throw Object.assign(new Error("Email is not configured."), { code: "NOT_CONFIGURED" });
    return true;
  } catch (error) {
    const code = error instanceof Error && "code" in error ? error.code : "UNKNOWN";
    console.error(`Appointment email failed. Code: ${code}.`);
    return false;
  }
}

function describeAppointment(appointment: AppointmentEmail) {
  return [
    appointment.service_title,
    formatDay(dayKey(appointment.starts_at, appointment.time_zone)),
    `${formatTimeRange(appointment)} (${appointment.time_zone})`,
  ];
}

/** Tells the customer. */
export function sendAppointmentEmail(event: keyof typeof messages, appointment: AppointmentEmail) {
  const { subject, body } = messages[event];
  return sendEmail({
    to: appointment.customer_email,
    subject: `${subject}: ${appointment.service_title}`,
    heading: subject,
    intro: `Hola, ${appointment.customer_name}. ${body}`,
    details: describeAppointment(appointment),
    link: { path: `/citas/${appointment.id}`, label: "Ver la cita" },
    idempotencyKey: `appointment-${event}/${appointment.id}/${Date.parse(appointment.starts_at)}`,
  });
}

/** Tells the business on its devices and by email. Answering the email writes to the customer. */
export async function notifyBusiness(
  event: "booked" | "rescheduled",
  appointment: AppointmentEmail & { customer_phone: string | null },
) {
  const heading = event === "booked" ? "Nueva cita por confirmar" : "Un cliente cambió su cita";
  const details = describeAppointment(appointment);
  const [service, day] = details;
  await notifyAdmins({
    title: heading,
    body: `${appointment.customer_name}: ${service}. ${day}, ${formatTimeRange(appointment)}.`,
    url: "/admin/citas",
  });

  const to = process.env.APPOINTMENTS_EMAIL?.trim();
  if (!to) {
    console.error("The business was not emailed about an appointment. Set APPOINTMENTS_EMAIL.");
    return;
  }
  await sendEmail({
    to,
    subject: `${heading}: ${appointment.customer_name}`,
    heading,
    intro: `${appointment.customer_name} ${event === "booked" ? "pidió una cita" : "eligió otro horario"}. Confírmala desde el panel.`,
    details: [
      ...details,
      `Correo: ${appointment.customer_email}`,
      ...(appointment.customer_phone ? [`Teléfono: ${appointment.customer_phone}`] : []),
    ],
    link: { path: "/admin/citas", label: "Abrir las citas" },
    replyTo: appointment.customer_email,
  });
}
