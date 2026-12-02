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
