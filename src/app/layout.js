import "./globals.css";
import Header from "@/components/Header";
import { Separator } from "@/components/ui/separator";
import Navbar from "@/components/Navbar";
import { ThemeProvider } from "@/components/theme-provider";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/react";

export const metadata = {
  title: "Abhiram Pai",
  description: "Blogs by Abhiram Pai",
  referrer: "origin-when-cross-origin",
  keywords: ["Next.js", "React", "JavaScript"],
  authors: [{ name: "Abhiram Pai" }],
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  robots: {
    index: true,
    follow: true,
    nocache: true,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  manifest: "/manifest.json",
  category: "blog",
  openGraph: {
    images: ["/assets/abhirampai.jpeg"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <nav className="sticky top-0 z-20 flex w-full items-center justify-between border-b border-white/10 bg-slate-950 px-4 py-3 text-white shadow-sm backdrop-blur sm:px-6 lg:border-border/70 lg:bg-background/90 lg:text-foreground lg:shadow-none">
            <Navbar />
          </nav>
          <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pb-14 pt-8 sm:px-6">
            <Header />
            <Separator className="w-full" />
            {children}
          </main>
          <SpeedInsights />
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
