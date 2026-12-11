import Link from "next/link";
import { site } from "@/data/site";

const navLinks = [
  { href: "/projects", label: "projects" },
  { href: "/writing", label: "writing" },
];

export function Navbar() {
  return (
    <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-6 sm:px-6">
      <Link href="/" className="group flex items-center gap-2 font-semibold tracking-tight">
        <span aria-hidden className="h-2 w-2 rounded-full bg-accent transition-transform group-hover:scale-125" />
        {site.name}
      </Link>
      <nav className="flex gap-5 font-mono text-sm text-muted">
        {navLinks.map((link) => (
          <Link key={link.href} href={link.href} className="hover:text-accent">
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
