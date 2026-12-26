import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Navigation } from "@/components/navigation";
import { Toaster } from "@/components/ui/sonner";
import { AIHelpAssistant } from "@/components/ai/ai-help-assistant";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "3D HouseBuilder AI - AI-Powered Home Design Platform",
  description: "Generate, edit, and export 3D house models with AI assistance. Professional home design made simple.",
  keywords: ["3D", "house design", "AI", "architecture", "home builder", "interior design"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className="relative min-h-screen flex flex-col">
            <Navigation />
            <main className="flex-1">{children}</main>
          </div>
          <AIHelpAssistant />
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}

