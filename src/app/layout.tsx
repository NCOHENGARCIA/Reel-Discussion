import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Signalroom — a field guide for short-form video",
  description: "Study the hooks, structure, edits, and calls to action in videos you choose. Analysis stays local on your Mac.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
