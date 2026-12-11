import Link from "next/link";
import { site } from "@/data/site";

const navLinks = [
  { href: "/projects", label: "Projects" },
  { href: "/writing", label: "Writing" },
];

export function Navbar() {
  return (
    <header className="mx-auto flex w-full max-w-2xl items-center justify-between px-5 py-8">
      <Link href="/" className="font-medium tracking-tight">
        {site.name}
      </Link>
      <nav className="flex gap-6 text-sm text-muted">
        {navLinks.map((link) => (
          <Link key={link.href} href={link.href} className="transition-colors hover:text-foreground">
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
