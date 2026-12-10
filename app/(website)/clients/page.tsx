import type { Metadata } from "next";
import ClientsPage from "@/features/clients/page/ClientsPage";
import { clientsMetadata } from "@/features/clients/constants/clients.constants";

export const metadata: Metadata = clientsMetadata;

export default function Clients() {
  return <ClientsPage />;
}
