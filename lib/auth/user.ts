import "server-only";

type PublicUserSource = {
    _id: { toString(): string };
    name: string;
    email: string;
    number: string;
    role?: string | null;
    profilePicture?: string | null;
    isActive?: boolean | null;
    emailVerified?: boolean | null;
    numberVerified?: boolean | null;
    lastLoginAt?: Date | null;
    createdAt?: Date | null;
};

/** The only user fields ever sent to the client (no password / OTP data). */
export function toPublicUser(user: PublicUserSource) {
    return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        number: user.number,
        role: user.role ?? "editor",
        profilePicture: user.profilePicture ?? null,
        isActive: Boolean(user.isActive),
        emailVerified: Boolean(user.emailVerified),
        numberVerified: Boolean(user.numberVerified),
        lastLoginAt: user.lastLoginAt ?? null,
        createdAt: user.createdAt ?? null,
    };
}

export const PENDING_APPROVAL_MESSAGE =
    "Login successful, but your account is waiting for admin approval. You'll be able to access the dashboard once an admin verifies you.";
