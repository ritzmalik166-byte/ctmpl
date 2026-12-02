import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import mongoose from "mongoose";
import { connectDB } from "@/database/connection";
import { User } from "@/database/schema/User.Schema";
import { AUTH_COOKIE_NAME, verifyAuthToken } from "./jwt";
import { toPublicUser } from "./user";

/** Returns the logged-in user (active or not), or null. For use in Server Components. */
export async function getCurrentUser() {
    const cookieStore = await cookies();
    const payload = await verifyAuthToken(cookieStore.get(AUTH_COOKIE_NAME)?.value);
    if (!payload || !mongoose.isValidObjectId(payload.sub)) return null;

    await connectDB();
    const user = await User.findById(payload.sub).lean();
    return user ? toPublicUser(user) : null;
}

/**
 * Use at the top of the /admin-dashboard layout/page (second line of defence after proxy.ts):
 *   const user = await requireActiveUser();
 * Not logged in → /login. Logged in but not approved → /pending-approval.
 */
export async function requireActiveUser() {
    const user = await getCurrentUser();
    if (!user) redirect("/login");
    if (!user.isActive) redirect("/pending-approval");
    return user;
}
