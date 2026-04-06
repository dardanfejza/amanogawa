import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Amanogawa — 天の川",
  description:
    "The river of heaven — a contemplation of the Milky Way through Japanese cultural lens.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
