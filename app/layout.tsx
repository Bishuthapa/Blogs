import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import NavBar from "@/components/navBar";
import { FEED_PATH, SITE_NAME, SITE_URL } from "@/lib/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Only code blocks use this font, so it is not preloaded.
const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

// Runs before the first paint so dark-mode readers do not see a white flash.
const themeScript = `try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.classList.add(t)}catch(e){}`;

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
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <NavBar />
        {children}
        <Toaster />
        

      </body>
    </html>
  );
}
