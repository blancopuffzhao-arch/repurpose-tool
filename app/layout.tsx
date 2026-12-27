import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Repurpose — Turn one long-form piece into 5 native posts",
    template: "%s · Repurpose",
  },
  description:
    "Paste a blog post, newsletter or transcript and get ready-to-post LinkedIn, X, 小红书 and Weibo drafts. Your words, your review, your brand.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-slate-900 antialiased">{children}</body>
    </html>
  );
}
