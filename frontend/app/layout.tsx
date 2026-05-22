import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AuraCast — AI Call Recording Analyzer",
  description:
    "Upload call recordings and instantly get AI-generated transcripts, sentiment analysis, keyword extraction, and actionable insights powered by Groq Whisper and Llama-3.",
  keywords: [
    "call recording analyzer",
    "AI transcription",
    "speech to text",
    "sentiment analysis",
    "Groq Whisper",
    "call intelligence",
  ],
  authors: [{ name: "AuraCast" }],
  openGraph: {
    title: "AuraCast — AI Call Recording Analyzer",
    description:
      "Transcribe and analyze call recordings with AI-powered insights, sentiment, and keyword extraction.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
