import "server-only";

/**
 * Sends an OTP SMS through the bulk-SMS gateway configured in .env.
 *
 * NOTE: the query-parameter names below (apikey / senderid / number / message)
 * follow the usual format for this kind of `apikey.php` gateway. Confirm them
 * against your SMS provider's docs; DLT-registered templates may also need a
 * `templateid` parameter (set SMS_TEMPLATE_ID if so).
 */
export async function sendSmsOtp(number: string, otp: string): Promise<void> {
    const { SMS_API_KEY, SMS_SENDER_ID, SMS_API_URL, SMS_OTP_TEMPLATE, SMS_TEMPLATE_ID } = process.env;
    if (!SMS_API_KEY || !SMS_SENDER_ID || !SMS_API_URL || !SMS_OTP_TEMPLATE) {
        throw new Error("SMS_API_KEY, SMS_SENDER_ID, SMS_API_URL and SMS_OTP_TEMPLATE must be set");
    }

    // The template must match the DLT-approved text exactly; only the variable is replaced.
    const message = SMS_OTP_TEMPLATE.replace("{#num#}", otp);

    const url = new URL(SMS_API_URL);
    url.searchParams.set("apikey", SMS_API_KEY);
    url.searchParams.set("senderid", SMS_SENDER_ID);
    url.searchParams.set("number", number);
    url.searchParams.set("message", message);
    if (SMS_TEMPLATE_ID) url.searchParams.set("templateid", SMS_TEMPLATE_ID);

    const res = await fetch(url, { method: "GET", cache: "no-store", signal: AbortSignal.timeout(10_000) });
    const body = await res.text();

    if (!res.ok || /error|invalid|fail/i.test(body)) {
        // Log the provider response, but never the URL (it contains the API key).
        console.error("[sms] Gateway rejected OTP SMS:", res.status, body.slice(0, 300));
        throw new Error("Failed to send SMS");
    }
}
