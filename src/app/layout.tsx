import type { Metadata } from "next";
import { Big_Shoulders, Inter, JetBrains_Mono, Newsreader, Public_Sans, Spline_Sans_Mono } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { site } from "@/data/site";
import "./globals.css";

// Inter for reading, Newsreader for big headings (see globals.css), JetBrains Mono for code. Posts and
// the other pages use these; the homepage swaps in its own three below.
const sans = Inter({
  variable: "--font-body",
  subsets: ["latin"],
});

const serif = Newsreader({
  variable: "--font-display",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const mono = JetBrains_Mono({
  variable: "--font-code",
  subsets: ["latin"],
});

// The homepage (see globals.css, .floodlight): Big Shoulders for display, Public Sans for
// reading, Spline Sans Mono for the console.
const shoulders = Big_Shoulders({
  variable: "--font-shoulders",
  subsets: ["latin"],
  // Optical size axis: the big headline and the small tab labels each get their own cut.
  axes: ["opsz"],
});

const publicSans = Public_Sans({
  variable: "--font-public",
  subsets: ["latin"],
});

const spline = Spline_Sans_Mono({
  variable: "--font-spline",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | ${site.title}`,
    template: `%s | ${site.name}`,
  },
  description:
    "Data & AI engineer in New York. I build data pipelines and warehouses, and the LLM agents and evals that run on them.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${serif.variable} ${mono.variable} ${shoulders.variable} ${publicSans.variable} ${spline.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Navbar />
        <main className="mx-auto w-full max-w-3xl px-4 sm:px-6">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
