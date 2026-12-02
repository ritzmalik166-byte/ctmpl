/** Copy for the staff entrance (login, signup, pending approval). */

export const DASHBOARD_PATH = "/admin-dashboard";
export const RESEND_SECONDS = 60;

export const loginCopy = {
  eyebrow: "Staff entrance",
  title: "Welcome back to the office.",
  intro: "Sign in with your email or mobile number. We'll send a one-time code to the one you use.",
  identifierLabel: "Email or mobile",
  identifierPlaceholder: "you@ctm.co.in or 98765 43210",
  passwordLabel: "Password",
  passwordPlaceholder: "your secret word",
  submit: "Send my code",
  sending: "Checking the register",
  otpTitle: "Check your",
  otpLabel: "One-time code",
  verify: "Let me in",
  verifying: "Verifying",
  resend: "Resend code",
  resendIn: "Resend in",
  changeIdentifier: "Use a different email / number",
  grantedTitle: "Access granted.",
  grantedMessage: "Your desk is ready. Taking you to the dashboard…",
  noAccount: "New to the team?",
  signupLink: "Ask for a pass",
} as const;

export const signupCopy = {
  eyebrow: "New joinee form",
  title: "Get your staff pass.",
  intro: "Fill in your details, verify your email and mobile, and an admin will switch your pass on.",
  steps: ["Details", "Email", "Mobile"] as const,
  fields: {
    name: { label: "Full name", placeholder: "Your name, as on your desk", autoComplete: "name" },
    email: { label: "Email", placeholder: "you@ctm.co.in", autoComplete: "email" },
    number: { label: "Mobile", placeholder: "98765 43210", autoComplete: "tel-national" },
    password: { label: "Password", placeholder: "min. 8 characters", autoComplete: "new-password" },
    confirm: { label: "Confirm password", placeholder: "once more, for luck", autoComplete: "new-password" },
  },
  submit: "Verify my email",
  sending: "Posting your form",
  emailTitle: "We've mailed a code to",
  numberTitle: "Now the code we texted to",
  verifyEmail: "Verify email",
  verifyNumber: "Verify mobile & finish",
  doneTitle: "Welcome aboard",
  doneMessage:
    "Your email and mobile are verified and your pass is on the admin's desk. You'll be able to open the dashboard as soon as they approve it.",
  doneSignature: "— Team CTM",
  haveAccount: "Already have a pass?",
  loginLink: "Sign in",
  backToDetails: "Start over",
} as const;

export const pendingCopy = {
  eyebrow: "At the reception",
  title: "Login successful.",
  message:
    "Your account is verified, but it's still waiting for an admin to approve it. You'll be able to access the dashboard once an admin verifies you.",
  hint: "Nothing to do on your side. Grab a chai, and check back a little later.",
  signature: "— The front desk",
  back: "Back to website",
  login: "Try signing in again",
} as const;

/** Sticky notes shown on /login when the proxy sends someone back (?reason=…). */
export const loginReasons: Record<string, string> = {
  token_expired: "Your session expired. Please sign in again.",
  session_invalid: "We couldn't confirm your session. Please sign in again.",
  pending_approval: "Your account is still waiting for admin approval.",
};
