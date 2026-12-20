import type { Metadata, Viewport } from "next";
import { ThemeProvider, themeBootstrap } from "@/components/providers/ThemeProvider";
import "./globals.css";

export const metadata: Metadata = {
  applicationName: "My Life Planner",
  title: {
    default: "My Life Planner",
    template: "%s | My Life Planner",
  },
  description: "A calm, considered space for planning your life.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "My Life Planner",
  },
};

export const viewport: Viewport = {
  themeColor: "#f5f5ee",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeBootstrap }} /></head>
      <body className="min-h-full"><ThemeProvider>{children}</ThemeProvider></body>
    </html>
  );
}
