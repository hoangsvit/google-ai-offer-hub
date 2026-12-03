import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
export const metadata: Metadata = {
  title: "Google AI Offer Hub | Official AI promotions",
  description: "Independent directory of Google AI Plus, Pro and Ultra promotions, eligibility, deadlines and official sources.",
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en" suppressHydrationWarning><body>{children}</body></html>;
}
