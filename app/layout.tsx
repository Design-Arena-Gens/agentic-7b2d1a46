import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Script Generator Agent",
  description: "AI-powered script generation tool",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
