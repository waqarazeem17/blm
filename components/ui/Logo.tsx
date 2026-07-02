import Image from "next/image";
import Link from "next/link";

/** The real brand logo (public/logo.jpg), rendered as a rounded tile. */
export function LogoImage({
  size = 36,
  className = "",
  priority = false,
}: {
  size?: number;
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src="/logo.jpg"
      alt="BlackLine Matrix"
      width={size}
      height={size}
      priority={priority}
      className={`rounded-lg object-cover ring-1 ring-line ${className}`}
    />
  );
}

type LogoProps = {
  className?: string;
  asLink?: boolean;
  showWordmark?: boolean;
};

/** Logo lockup: real logo tile + crisp gradient wordmark (used in nav & footer). */
export default function Logo({
  className = "",
  asLink = true,
  showWordmark = true,
}: LogoProps) {
  const content = (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <LogoImage size={60} className="size-16" priority />
      {showWordmark && (
        <span className="text-gradient-brand font-display text-lg font-bold tracking-[0.13em] whitespace-nowrap">
          BLACKLINE MATRIX
        </span>
      )}
    </span>
  );

  if (!asLink) return content;

  return (
    <Link href="/" aria-label="BlackLine Matrix — home" className="inline-flex">
      {content}
    </Link>
  );
}
