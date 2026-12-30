import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import NavWrapper from "@/components/NavWrapper";
import { FEED_PATH, SITE_NAME, SITE_URL } from "@/lib/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Blogs",
    template: "%s | Blogs",
  },
  description: "A blogging platform for sharing daily life moments and having fun.",
  authors: [
    { name: "Bishu Thapa", url: "https://github.com/Bishuthapa" },
    { name: "Bishesh Thapa", url: "https://github.com/bishuthapa" },
  ],
  keywords: ["Bishuthapa blogs", "bishuthapa-blog","bishuthapa-blogs","Blogs", "Blog", "Blogging", "Blogging Platform", "Nextjs", "Bishu blog", "Bishu blogs", "Bishesh blog", "Bishesh blogs", "Nepal", "AI blogs", "Bishu Thapa", "bishu thapa", "Bishu-thapa", "bishu-thapa"],
  icons: {
    icon: "/window.svg",
  },
  alternates: {
    // Canonical links are set per page. Set here, every page would claim to be the homepage.
    types: {
      "application/rss+xml": FEED_PATH,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE_NAME,
    title: "Blogs",
    description: "A Blogging Platform",
  },
  twitter: {
    card: "summary_large_image",
    title: "Blogs",
    description: "A Blogging Platform",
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
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <NavWrapper />
        {children}
        <Toaster />
        

      </body>
    </html>
  );
}
