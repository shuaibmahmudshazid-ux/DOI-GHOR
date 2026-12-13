import type { Metadata } from "next";
import { Galada, Hind_Siliguri, Tiro_Bangla } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";

const galada = Galada({
  weight: "400",
  subsets: ["bengali", "latin"],
  variable: "--font-display",
  display: "swap",
});

const tiroBangla = Tiro_Bangla({
  weight: "400",
  subsets: ["bengali", "latin"],
  variable: "--font-heritage",
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  weight: ["400", "500", "600", "700"],
  subsets: ["bengali", "latin"],
  variable: "--font-sans-bn",
  display: "swap",
});

export const metadata: Metadata = {
  title: "দই ঘর | DOI GHOR — খাঁটি ঐতিহ্যের স্বাদ | Authentic Artisanal Curd",
  description:
    "খাঁটি গরুর দুধ ও মাটির হাঁড়িতে তৈরি ঐতিহ্যবাহী মিষ্টি দই, শাহী দই, টক দই ও ডায়েট দই। Traditional Bengali Artisanal Yogurt & Curd Shop.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      className={`${galada.variable} ${tiroBangla.variable} ${hindSiliguri.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-cream-50 text-terracotta-900 font-sans">
        <StoreProvider>
          <Navbar />
          <CartDrawer />
          <main className="flex-1">{children}</main>
          <Footer />
        </StoreProvider>
      </body>
    </html>
  );
}
