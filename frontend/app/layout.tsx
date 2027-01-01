import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

// The width axis is the point: headlines are set narrow and black, and cut-out letters mix widths.
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f2f2" },
    { media: "(prefers-color-scheme: dark)", color: "#0f0f0f" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "FashAr | AI-Powered Personal Stylist",
  description: "Ditch outfit anxiety. Get immediate, objective feedback on your outfit and discover the exact missing piece to complete your look.",
  keywords: ["AI Stylist", "Fashion AI", "Outfit Checker", "Personal Styling", "Generative AI Fashion"],
  authors: [{ name: "FashAr Team" }],
  openGraph: {
    title: "FashAr | AI-Powered Personal Stylist",
    description: "Upload a mirror selfie. FashAr reads each garment, scores the outfit and finds the missing piece.",
    url: "https://fashar.app",
    siteName: "FashAr",
    images: [
      {
        url: "/og-image.jpg", // Placeholder - user can add actual image later
        width: 1200,
        height: 630,
        alt: "FashAr - AI Personal Stylist",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "FashAr | AI-Powered Personal Stylist",
    description: "Get immediate, objective feedback on your outfit and discover the exact missing piece to complete your look.",
    images: ["/og-image.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      afterSignOutUrl="/"
      appearance={{
        layout: {
          socialButtonsVariant: 'iconButton',
        },
        elements: {
          userButtonAvatarBox: "h-9 w-9",
        },
        variables: {
          colorPrimary: "var(--ink)",
          colorPrimaryForeground: "var(--paper)",
          colorBackground: "var(--sheet)",
          colorForeground: "var(--ink)",
          colorMutedForeground: "var(--muted)",
          colorInput: "var(--sheet)",
          colorInputForeground: "var(--ink)",
          colorNeutral: "var(--ink)",
          fontFamily: "var(--font-archivo)",
          borderRadius: "6px",
        }
      }}
    >
      <html lang="en" className={archivo.variable} suppressHydrationWarning>
        <body className="min-h-screen font-sans antialiased">
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            {children}
            <Toaster position="top-center" offset={88} mobileOffset={{ top: 80 }} richColors closeButton theme="system" />
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
