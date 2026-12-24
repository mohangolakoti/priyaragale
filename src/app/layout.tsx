import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  Great_Vibes,
  Lato,
  Noto_Serif_Telugu,
} from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-great-vibes",
  display: "swap",
});

const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-lato",
  display: "swap",
});

const notoTelugu = Noto_Serif_Telugu({
  subsets: ["telugu"],
  weight: ["600", "700"],
  variable: "--font-telugu",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Priya Raagale — A Jamming Session",
  description:
    "Sing • Connect • Feel. Join us on 15–17 Jan 2027 in Kakinada for an intimate evening of timeless melodies with Thanmayee Pingali.",
};

export const viewport: Viewport = {
  themeColor: "#4A0914",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${greatVibes.variable} ${lato.variable} ${notoTelugu.variable}`}
    >
      <body className="min-h-screen bg-ivory text-midnight/85 font-body antialiased selection:bg-amber selection:text-midnight">
        {children}
      </body>
    </html>
  );
}
