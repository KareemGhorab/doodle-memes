import type { Metadata, Viewport } from "next";
import "./fonts.css";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

export const metadata: Metadata = {
  metadataBase: new URL("https://memes.kareemhany.com"),
  title: "Doodle Memes: make a meme, copy it, done",
  description:
    "A free meme maker with a hand-drawn look. Pick a template or use your own picture, add text, then copy or download. No account needed.",
  // A private-ish tool: people with the link can use it, search engines skip it.
  // vercel.json sends the same rule as a header, which also covers the pictures.
  // Don't add a robots.txt that blocks crawling: crawlers must be able to read this.
  robots: { index: false, follow: false, noimageindex: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1c1b1f" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider>{children}</TooltipProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
