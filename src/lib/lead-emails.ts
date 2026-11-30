import { buildCustomerBookingReceivedEmail } from "@/lib/customer-booking-received-email";
import { buildCustomerCancellationEmail } from "@/lib/customer-cancellation-email";
import { buildCustomerConfirmationEmail } from "@/lib/customer-confirmation-email";
import { createLeadConfirmToken } from "@/lib/lead-confirm";
import { buildProgressUpdateEmail } from "@/lib/progress-update-email";
import { buildTeamNotificationEmail } from "@/lib/team-notification-email";
import type { ProgressReport } from "@/lib/progress-reports";

type ResendPayload = {
  from: string;
  to: string[];
  subject: string;
  text: string;
  html: string;
  reply_to?: string | string[];
};

/** Inbox that can actually receive mail. reservas@ is only the visible From. */
const DEFAULT_REPLY_TO = "explora.sclub@gmail.com";

export async function sendResendEmail(email: ResendPayload): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...email,
      reply_to: email.reply_to ?? process.env.LEAD_NOTIFICATION_EMAIL ?? DEFAULT_REPLY_TO,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Resend API ${response.status}: ${body}`);
  }
}

export { createLeadConfirmToken };

/**
 * Emails that push students to the account area (progress ficha, complete-profile reminder).
 * Flip to true when the team is ready to run that flow.
 */
export const STUDENT_AREA_EMAILS_ENABLED = false;

function getEmailConfig() {
  return {
    from: process.env.RESEND_FROM ?? "Explora School <reservas@explora-school.es>",
    teamTo: process.env.LEAD_NOTIFICATION_EMAIL ?? "explora.sclub@gmail.com",
    siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.explora-school.es").replace(/\/$/, ""),
    confirmSecret: process.env.LEAD_CONFIRM_SECRET,
  };
}

export async function sendTeamLeadNotification(
  leadId: string,
  data: Record<string, unknown>,
): Promise<void> {
  const { from, teamTo, siteUrl, confirmSecret } = getEmailConfig();
  const { subject, text, html } = buildTeamNotificationEmail({
    leadId,
    data,
    siteUrl,
    confirmSecret,
  });
  await sendResendEmail({ from, to: [teamTo], subject, text, html });
}

async function requireCustomerMailbox(data: Record<string, unknown>) {
  const { from, siteUrl } = getEmailConfig();
  const customerEmail = String(data.email ?? "").trim();
  if (!customerEmail) {
    throw new Error("Lead has no customer email");
  }
  if (!from.includes("@")) {
    throw new Error("RESEND_FROM is not configured");
  }
  return { from, siteUrl, customerEmail };
}

export async function sendCustomerBookingReceived(data: Record<string, unknown>): Promise<void> {
  const { from, siteUrl, customerEmail } = await requireCustomerMailbox(data);
  const { subject, text, html } = buildCustomerBookingReceivedEmail({ data, siteUrl });
  await sendResendEmail({ from, to: [customerEmail], subject, text, html });
}

export async function sendCustomerBookingConfirmation(data: Record<string, unknown>): Promise<void> {
  const { from, siteUrl, customerEmail } = await requireCustomerMailbox(data);
  const { subject, text, html } = buildCustomerConfirmationEmail({ data, siteUrl });
  await sendResendEmail({ from, to: [customerEmail], subject, text, html });
}

export async function sendCustomerBookingCancellation(data: Record<string, unknown>): Promise<void> {
  const { from, siteUrl, customerEmail } = await requireCustomerMailbox(data);
  const { subject, text, html } = buildCustomerCancellationEmail({ data, siteUrl });
  await sendResendEmail({ from, to: [customerEmail], subject, text, html });
}

export async function sendStudentProgressUpdateEmail(
  report: ProgressReport,
  options?: { isNew?: boolean },
): Promise<void> {
  if (!STUDENT_AREA_EMAILS_ENABLED) {
    return;
  }
  const { from, siteUrl, customerEmail } = await requireCustomerMailbox({
    email: report.studentEmail,
  });
  const { subject, text, html } = buildProgressUpdateEmail({
    report,
    siteUrl,
    isNew: options?.isNew,
  });
  await sendResendEmail({ from, to: [customerEmail], subject, text, html });
}
