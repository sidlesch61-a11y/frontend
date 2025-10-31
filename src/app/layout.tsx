import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts";
import { Toaster } from "sonner";
import Image from "next/image";
import Link from "next/link";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Prontivus - Healthcare Management System",
  description: "Comprehensive healthcare management platform",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
          <body
            className={`${geistSans.variable} ${geistMono.variable} antialiased`}
          >
            <AuthProvider>
              <header className="sticky top-0 z-50 border-b bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/60">
                <div className="mx-auto max-w-7xl px-4 h-14 flex items-center">
                  <Link href="/" className="inline-flex items-center">
                    <Image
                      src={"/Logo/Prontivus Horizontal Transparents.png"}
                      alt="Prontivus"
                      height={40}
                      width={200}
                      priority
                      style={{ height: 40, width: "auto" }}
                    />
                  </Link>
                  <div className="flex-1" />
                </div>
              </header>
              {children}
              <footer className="text-center text-xs text-gray-500 py-4">Prontivus — Cuidado inteligente</footer>
            </AuthProvider>
            <Toaster position="top-right" />
          </body>
    </html>
  );
}
