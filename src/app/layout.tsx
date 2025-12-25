import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

// ============================================
// FONT CONFIGURATION - JetBrains Mono
// ============================================

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// ============================================
// METADATA - SEO Configuration
// ============================================

export const metadata: Metadata = {
  title: "Yiğit | Vibe Coder",
  description: "Interactive terminal-style portfolio. Explore my projects, skills, and experience through a retro command-line interface.",
  keywords: ["developer", "portfolio", "full stack", "Next.js", "TypeScript", "terminal"],
  authors: [{ name: "Yiğit" }],
  creator: "Yiğit",
  openGraph: {
    type: "website",
    locale: "en_US",
    title: "Yiğit | Vibe Coder",
    description: "Interactive terminal-style portfolio",
    siteName: "Yiğit's Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Yiğit | Vibe Coder",
    description: "Interactive terminal-style portfolio",
  },
  robots: {
    index: true,
    follow: true,
  },
};

// Viewport configuration (separated from metadata in Next.js 15+)
export const viewport = {
  themeColor: "#00ff41",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

// ============================================
// ROOT LAYOUT
// ============================================

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <meta name="color-scheme" content="dark" />
      </head>
      <body className={`${jetbrainsMono.variable} font-mono antialiased`}>
        {children}
      </body>
    </html>
  );
}
