import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Repurpose — Turn one long-form piece into 7 native posts",
    template: "%s · Repurpose",
  },
  description:
    "Paste a blog post, newsletter or transcript and get ready-to-post LinkedIn, X, 小红书, Weibo, Newsletter, Telegram and 公众号 drafts. Your words, your review, your brand.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-slate-900 antialiased">{children}</body>
    </html>
  );
}
