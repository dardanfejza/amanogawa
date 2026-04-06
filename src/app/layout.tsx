import type { Metadata } from "next";
import { shippori, inter } from "@/lib/fonts";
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
    <html
      lang="ja"
      className={`${shippori.variable} ${inter.variable} antialiased`}
    >
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
