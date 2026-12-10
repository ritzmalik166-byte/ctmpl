import type { Metadata } from "next";
import PortfolioPage from "@/features/portfolio/page/PortfolioPage";
import { portfolioMetadata } from "@/features/portfolio/constants/portfolio.constants";

export const metadata: Metadata = portfolioMetadata;

export default function Portfolio() {
  return <PortfolioPage />;
}
