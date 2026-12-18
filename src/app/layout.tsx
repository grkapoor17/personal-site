import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Martian_Mono, Newsreader, Space_Mono } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { site } from "@/data/site";
import "./globals.css";

// Inter for reading, Newsreader for big headings (see globals.css), JetBrains Mono for the console.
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

// The homepage console's face. Space Mono is only here so the preview can compare (?console=space).
const consoleFace = Martian_Mono({
  variable: "--font-martian",
  subsets: ["latin"],
  // Width axis, so the tabs can run condensed on phones.
  axes: ["wdth"],
});

const consoleAlt = Space_Mono({
  variable: "--font-space",
  subsets: ["latin"],
  weight: ["400", "700"],
  preload: false,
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
      className={`${sans.variable} ${serif.variable} ${mono.variable} ${consoleFace.variable} ${consoleAlt.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Navbar />
        <main className="mx-auto w-full max-w-3xl px-4 sm:px-6">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
