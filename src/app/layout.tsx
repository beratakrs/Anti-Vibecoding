import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Anti-Vibecoding — İnteraktif Yazılım Mimarisi & Sistem Denetim Arenası",
    template: "%s · Anti-Vibecoding",
  },
  description:
    "AI senin junior geliştiricin, sen ise onu denetleyen Mimarsın. Gerçek üretim vakalarını kırarak, F12 & SQL okuyarak ve AI'a doğru görevi vererek rütbeni yükselt.",
  openGraph: {
    title: "Anti-Vibecoding — Yazılım Mimarisi & Sistem Denetim Arenası",
    description:
      "Kod ezberleme, AI'ın kurduğu sistemi denetle. API Key sızıntısı, RLS, CORS, IDOR, N+1 SQL ve Race Condition vakalarını canlı simülatörde çöz.",
    type: "website",
    locale: "tr_TR",
    siteName: "Anti-Vibecoding",
  },
  twitter: {
    card: "summary_large_image",
    title: "Anti-Vibecoding — Yazılım Mimarisi & Sistem Denetim Arenası",
    description:
      "AI senin junior'ın, sen ise onu denetleyen Mimarsın. Gerçek vakaları kırarak öğren ve rütbe atla.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={`${inter.variable} ${jetbrainsMono.variable} dark`}>
      <body className="min-h-screen bg-[#0B1120] text-slate-100 selection:bg-sky-500/30 selection:text-sky-100">
        {children}
      </body>
    </html>
  );
}
