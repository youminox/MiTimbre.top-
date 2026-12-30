import type { Metadata } from "next";
import { Hanken_Grotesk, JetBrains_Mono } from "next/font/google";
import { ADSENSE_CLIENT, SITE_DOMAIN, SITE_TAGLINE } from "@/lib/site";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import ClientEffects from "@/components/ClientEffects";
import ChatWidget from "@/components/ChatWidget";
import "./globals.css";

const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["600", "900"],
  variable: "--font-hanken",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${SITE_DOMAIN} — ${SITE_TAGLINE}`,
  description:
    "Plataforma en español especializada en timbres inteligentes, videoporteros de 2 hilos, mirillas digitales e intercomunicadores. Selector interactivo y comparativas reales de Amazon.",
  robots: { index: true, follow: true },
  other: {
    "google-adsense-account": ADSENSE_CLIENT,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${hankenGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-screen bg-[#ece0d8] text-[#100d0c] antialiased">
        <SmoothScroll />
        <Header />
        <main>{children}</main>
        <Footer />
        <ChatWidget />
        <ClientEffects />
      </body>
    </html>
  );
}
