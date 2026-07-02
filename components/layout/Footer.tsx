import Link from "next/link";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedinIcon,
  YoutubeIcon,
} from "@/components/ui/SocialIcons";
import { brand, legal, navLinks, social } from "@/lib/content";

const socialIcons: Record<string, typeof YoutubeIcon> = {
  YouTube: YoutubeIcon,
  Instagram: InstagramIcon,
  Facebook: FacebookIcon,
  LinkedIn: LinkedinIcon,
};

export default function Footer() {
  return (
    <footer className="border-t border-line bg-panel">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="font-display text-sm font-bold tracking-[0.18em]">
              {brand.name}
            </p>
            <p className="mt-4 max-w-sm text-sm text-muted">{brand.tagline}</p>
            <div className="mt-6 flex gap-2">
              {social.map((s) => {
                const Icon = socialIcons[s.name];
                return (
                  <a
                    key={s.name}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${s.name} — ${s.handle}`}
                    className="rounded-ctl border border-line p-2.5 text-muted transition-colors hover:border-white/25 hover:text-text"
                  >
                    <Icon className="size-4" aria-hidden />
                  </a>
                );
              })}
            </div>
          </div>

          <nav aria-label="Quick links">
            <p className="font-mono text-xs tracking-[0.2em] text-muted uppercase">
              Explore
            </p>
            <ul className="mt-4 flex flex-col gap-2.5">
              {navLinks.map((link) => (
                <li key={link.target}>
                  <Link
                    href={`/${link.target}`}
                    className="text-sm text-muted transition-colors hover:text-text"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Account and legal">
            <p className="font-mono text-xs tracking-[0.2em] text-muted uppercase">
              Account
            </p>
            <ul className="mt-4 flex flex-col gap-2.5">
              <li>
                <Link href="/login" className="text-sm text-muted transition-colors hover:text-text">
                  Log in
                </Link>
              </li>
              <li>
                <Link href="/register" className="text-sm text-muted transition-colors hover:text-text">
                  Create account
                </Link>
              </li>
              {legal.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="text-sm text-muted transition-colors hover:text-text">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-xs text-muted">
            © {new Date().getFullYear()} BlackLine Matrix. All rights reserved.
          </p>
          <p className="font-mono text-xs text-muted/70">
            Trading involves risk. Nothing here is financial advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
