import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Leonson Kpodar - Électronique & Électroménager au Togo | Paiement à la livraison",
  description: "Leonson Kpodar - Boutique en ligne d'électronique et électroménager au Togo. Smartphones, TV, ordinateurs, réfrigérateurs, climatiseurs. Paiement à la livraison. Commandez via WhatsApp.",
  keywords: ["Leonson Kpodar", "électronique Togo", "électroménager Togo", "smartphones Lomé", "TV Togo", "paiement à la livraison", "boutique en ligne Togo"],
  authors: [{ name: "Leonson Kpodar" }],
  icons: { icon: "/images/logo.png" },
  openGraph: {
    title: "Leonson Kpodar - Électronique & Électroménager",
    description: "Achetez électronique et électroménager au Togo. Paiement à la livraison.",
    siteName: "Leonson Kpodar",
    type: "website",
    locale: "fr_TG",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
