import "server-only";
import nodemailer, { type Transporter } from "nodemailer";

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
    if (transporter) return transporter;

    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
        throw new Error("SMTP_HOST, SMTP_USER and SMTP_PASS must be set");
    }
    const port = Number(SMTP_PORT) || 587;

    transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port,
        secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465,
        auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
    return transporter;
}

function escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export async function sendEmailOtp(to: string, otp: string, purpose: "signup" | "login", name?: string) {
    const action = purpose === "signup" ? "verify your email" : "log in";
    const greetingText = name ? `Hi ${name},` : "Hi,";
    const greetingHtml = name ? `Hi ${escapeHtml(name)},` : "Hi,";

    await getTransporter().sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to,
        subject: `${otp} is your CTM verification code`,
        text: `${greetingText}\n\nUse ${otp} to ${action}. This code expires in 10 minutes.\nDon't share this code with anyone.\n\nTeam CONTENAISSANCE`,
        html: `
            <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;color:#111">
                <p>${greetingHtml}</p>
                <p>Use the code below to ${action}:</p>
                <p style="font-size:32px;font-weight:700;letter-spacing:8px;margin:24px 0">${otp}</p>
                <p>This code expires in <strong>10 minutes</strong>. Don't share it with anyone.</p>
                <p style="color:#666;font-size:12px">If you didn't request this, you can ignore this email.</p>
                <p>Team CONTENAISSANCE</p>
            </div>`,
    });
}

/** Who hears about new enquiries and applications: ENQUIRY_NOTIFY_TO (comma-separated). Unset: no email. */
function notifyList(): string[] {
    return (process.env.ENQUIRY_NOTIFY_TO ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
}

/**
 * Tells the team about a new enquiry or application (rows of label → value).
 * Quietly does nothing when ENQUIRY_NOTIFY_TO or SMTP isn't set up; never throws
 * (the enquiry is already saved, so a mail failure is only logged).
 */
export async function sendEnquiryNotification(subject: string, rows: [string, string][], dashboardPath: string, attachment?: { filename: string; content: Buffer }) {
    const to = notifyList();
    if (!to.length || !process.env.SMTP_HOST) return;
    try {
        const site = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/+$/, "");
        const link = site ? `${site}${dashboardPath}` : "";
        const filled = rows.filter(([, value]) => value);
        await getTransporter().sendMail({
            from: process.env.MAIL_FROM || process.env.SMTP_USER,
            to,
            subject,
            text: `${filled.map(([k, v]) => `${k}: ${v}`).join("\n")}${link ? `\n\nOpen in the dashboard: ${link}` : ""}`,
            html: `
            <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;color:#2b2825">
                <h2 style="margin:0 0 16px;font-size:20px">${escapeHtml(subject)}</h2>
                <table style="border-collapse:collapse;width:100%;font-size:14px">
                    ${filled
                        .map(
                            ([k, v]) =>
                                `<tr><td style="padding:6px 12px 6px 0;color:#67625e;vertical-align:top;white-space:nowrap">${escapeHtml(k)}</td><td style="padding:6px 0;white-space:pre-wrap">${escapeHtml(v)}</td></tr>`,
                        )
                        .join("")}
                </table>
                ${link ? `<p style="margin-top:20px"><a href="${escapeHtml(link)}" style="color:#d16a42;font-weight:700">Open in the dashboard →</a></p>` : ""}
            </div>`,
            ...(attachment ? { attachments: [{ filename: attachment.filename, content: attachment.content, contentType: "application/pdf" }] } : {}),
        });
    } catch (error) {
        console.error("[mailer] enquiry notification failed:", (error as Error).message);
    }
}

/** The one-time code for a contact enquiry or a career application (senders outside India). */
export async function sendEnquiryOtp(to: string, otp: string, purpose: "contact" | "career", name?: string) {
    const what = purpose === "career" ? "send your application" : "send your enquiry";
    const greetingText = name ? `Hi ${name},` : "Hi,";
    const greetingHtml = name ? `Hi ${escapeHtml(name)},` : "Hi,";
    await getTransporter().sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to,
        subject: `${otp} is your Creative Thinks Media code`,
        text: `${greetingText}\n\nUse ${otp} to confirm your email and ${what}. This code expires in 10 minutes.\nDon't share it with anyone.\n\nIf you didn't fill in our form, you can ignore this email.\n\nTeam Creative Thinks Media`,
        html: `
            <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;color:#2b2825">
                <p>${greetingHtml}</p>
                <p>Use the code below to confirm your email and ${what}:</p>
                <p style="font-size:32px;font-weight:700;letter-spacing:8px;margin:24px 0">${otp}</p>
                <p>This code expires in <strong>10 minutes</strong>. Don't share it with anyone.</p>
                <p style="color:#666;font-size:12px">If you didn't fill in our form, you can ignore this email.</p>
                <p>Team Creative Thinks Media</p>
            </div>`,
    });
}
