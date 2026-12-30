import type { Metadata } from "next";
import { Big_Shoulders, Inter, JetBrains_Mono, Newsreader, Spline_Sans_Mono } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { site } from "@/data/site";
import "./globals.css";

// Inter for reading, Newsreader for big headings (see globals.css), JetBrains Mono for code.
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

// The homepage console (see globals.css, .console-theme): Big Shoulders for result titles,
// Spline Sans Mono for everything typed or printed.
const shoulders = Big_Shoulders({
  variable: "--font-shoulders",
  subsets: ["latin"],
  // Optical size axis: big result titles and smaller metrics each get their own cut.
  axes: ["opsz"],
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
      className={`${sans.variable} ${serif.variable} ${mono.variable} ${shoulders.variable} ${spline.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Navbar />
        <main className="mx-auto w-full max-w-3xl px-4 sm:px-6">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
