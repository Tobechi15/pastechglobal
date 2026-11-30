import type { Metadata } from "next";
import { Chivo, Inter, Space_Grotesk } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const chivo = Chivo({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-chivo", display: "swap" });
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "PASTECH Global Technical Nig. — Industrial, Marine & Oilfield Supplies",
    template: "%s | PASTECH Global Technical Nig.",
  },
  description:
    "Genuine bolts and nuts, lubricants, chemicals, coatings, safety PPE and marine equipment supplied from Port Harcourt to sites, vessels and workshops across Nigeria.",
  keywords: [
    "industrial supply Nigeria",
    "marine equipment Port Harcourt",
    "bolts and nuts",
    "lubricants",
    "safety PPE",
    "oilfield supplies",
  ],
  openGraph: {
    title: "PASTECH Global Technical Nig. — Industrial, Marine & Oilfield Supplies",
    description:
      "Reliable supplies, uncompromising safety and technical excellence — from fasteners and lubricants to marine equipment in Port Harcourt.",
    type: "website",
  },
  icons: { icon: "/images/logo-mark.png", apple: "/images/logo-mark.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${inter.variable} ${chivo.variable} ${spaceGrotesk.variable}`}>
      <body>
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
