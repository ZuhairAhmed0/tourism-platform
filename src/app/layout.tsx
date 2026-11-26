import type { Metadata } from "next";
// import { IBM_Plex_Sans_Arabic, Reem_Kufi } from "next/font/google";
import { Tajawal, Reem_Kufi } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { arSA } from "@clerk/localizations";
import "./globals.css";
import Providers from "@/providers";
import Navbar from "@/components/Navbar";
import IntroSplash from "@/components/motion/IntroSplash";
import Footer from "@/components/Footer";

// خط النص: واضح ومريح للقراءة الطويلة
const tajawal = Tajawal({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "700"],
  variable: "--font-plex",
});

const kufi = Reem_Kufi({
  subsets: ["arabic", "latin"],
  variable: "--font-kufi",
});

export const metadata: Metadata = {
  title: "السياحة المجتمعية في السودان",
  description: "اكتشف السودان مع أبناء المنطقة المعتمدين",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // ClerkProvider يغلّف كل شيء (حول وسم html) وبواجهة عربية
    <ClerkProvider localization={arSA}>
      <html lang="ar" dir="rtl" suppressHydrationWarning>
        <body
          className={`${tajawal.variable} ${kufi.variable} bg-page font-sans text-ink antialiased`}
          suppressHydrationWarning
        >
          <Providers>
            <IntroSplash />
            <Navbar />
            {children}
            <Footer />
          </Providers>
        </body>
      </html>
    </ClerkProvider>
  );
}
