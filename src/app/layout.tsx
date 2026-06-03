import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TogoShop - Le meilleur de vos achats, livré chez vous | Boutique en ligne au Togo",
  description: "TogoShop - Boutique en ligne au Togo. Électronique, mode, beauté et plus. Paiement à la livraison. Commandez facilement via WhatsApp. Livraison dans tout le Togo.",
  keywords: ["TogoShop", "boutique en ligne Togo", "e-commerce Togo", "achat en ligne Lomé", "paiement à la livraison", "WhatsApp commande", "électronique Togo", "mode africaine"],
  authors: [{ name: "TogoShop" }],
  icons: {
    icon: "/images/logo.png",
  },
  openGraph: {
    title: "TogoShop - Le meilleur de vos achats, livré chez vous",
    description: "Boutique en ligne au Togo. Paiement à la livraison. Commandez facilement via WhatsApp.",
    url: "https://togoshop.tg",
    siteName: "TogoShop",
    type: "website",
    locale: "fr_TG",
  },
  twitter: {
    card: "summary_large_image",
    title: "TogoShop - Boutique en ligne au Togo",
    description: "Achetez en ligne, payez à la livraison. Commandez via WhatsApp !",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
