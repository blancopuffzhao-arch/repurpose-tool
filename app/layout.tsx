import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Repurpose — Turn one long-form piece into 7 native posts",
    template: "%s · Repurpose",
  },
  description:
    "Paste a blog post, newsletter or transcript and get ready-to-post LinkedIn, X, 小红书, Weibo, Newsletter, Telegram and 公众号 drafts. Your words, your review, your brand.",
  openGraph: {
    title: "Repurpose — Turn one long-form piece into 7 native posts",
    description:
      "One long-form piece. Seven platform-native posts. Free 3 articles, no signup.",
    url: "https://blancopuffzhao-arch.github.io/repurpose-tool/",
    siteName: "Repurpose",
    images: [
      {
        url: "https://blancopuffzhao-arch.github.io/repurpose-tool/og-cover.png",
        width: 1280,
        height: 720,
        alt: "Repurpose — one long-form piece, seven platform-native posts",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Repurpose — Turn one long-form piece into 7 native posts",
    description: "One long-form piece. Seven platform-native posts. Free 3 articles.",
    images: ["https://blancopuffzhao-arch.github.io/repurpose-tool/og-cover.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-slate-900 antialiased">{children}</body>
    </html>
  );
}
