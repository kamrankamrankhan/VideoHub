import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "next-themes";
import { PWARegister } from "@/components/PWARegister";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "VideoHub - Your Video Destination",
    template: "%s | VideoHub",
  },
  description: "Your destination for trending videos across Movies, Sports, Entertainment, Games, War documentaries, and News. Built with Next.js and YouTube API.",
  keywords: ["VideoHub", "YouTube", "Videos", "Movies", "Sports", "Entertainment", "Games", "News", "Next.js"],
  authors: [{ name: "VideoHub Team" }],
  manifest: "/manifest.json",
  icons: {
    icon: "/icons/icon-192.svg",
    apple: "/icons/icon-512.svg",
  },
  openGraph: {
    title: "VideoHub - Your Video Destination",
    description: "Discover trending videos across multiple categories",
    url: "https://videohub.app",
    siteName: "VideoHub",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "VideoHub - Your Video Destination",
    description: "Discover trending videos across multiple categories",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192.svg" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
          <PWARegister />
        </ThemeProvider>
      </body>
    </html>
  );
}
