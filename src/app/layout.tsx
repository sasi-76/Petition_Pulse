import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://petitionpulse.app"),
  title: { default: "PetitionPulse", template: "%s | PetitionPulse" },
  description: "Monitor civic engagement, save petitions, and amplify causes that matter.",
  openGraph: {
    title: "PetitionPulse",
    description: "Discover and follow UK Parliament petitions.",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} light h-full antialiased`}
    >
      <body className={`${inter.className} bg-background text-on-background antialiased min-h-screen flex flex-col`}>
        {children}
      </body>
    </html>
  );
}
