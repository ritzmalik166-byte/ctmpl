import type { Metadata } from "next";
import { UserManagement } from "@/features/dashboard/components/UserManagement";

export const metadata: Metadata = { title: "User management | CTM Dashboard" };

export default function UsersPage() {
    return <UserManagement />;
}
