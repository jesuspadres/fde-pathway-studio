import type { Metadata } from "next";
import { Open_Sans, PT_Sans, JetBrains_Mono } from "next/font/google";
import { EngagementProvider } from "@/context/engagement-context";
import "./globals.css";

const openSans = Open_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const ptSans = PT_Sans({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FDE Pathway Studio",
  description:
    "Interactive demo — Conversational Pathway design, simulation, and analytics for enterprise AI phone agents.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${openSans.variable} ${ptSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased">
        <EngagementProvider>{children}</EngagementProvider>
      </body>
    </html>
  );
}
