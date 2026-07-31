import type { Metadata } from "next";
import "./globals.css";
import "./widgets.css";
import "./enhancements.css";
import "./live.css";
import "./custom-builder.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://farmpilot.io"),
  title: "FarmPilot.io — Smart farming, made practical",
  description:
    "Design, build and control farm automation with simple tools, farm-ready hardware and long-range LoRa connectivity.",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
  openGraph: {
    title: "FarmPilot.io — Your farm. Working smarter.",
    description:
      "Design, build and control farm automation without needing to be an engineer.",
    images: ["/og.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "FarmPilot.io — Your farm. Working smarter.",
    description: "Farm automation made practical.",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
