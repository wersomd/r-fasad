import Link from "next/link";

export function Logo({ className = "", onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <Link href="/" className={`group inline-flex items-center gap-2.5 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo-mark.png"
        alt="R-Fasad"
        width={26}
        height={36}
        className={`h-[30px] w-auto transition-transform duration-300 group-hover:scale-105 ${
          onDark ? "brightness-0 invert" : ""
        }`}
      />
      <span
        className={`font-display translate-y-[0.5px] text-[19px] font-semibold leading-none tracking-tight ${
          onDark ? "text-white" : "text-ink"
        }`}
      >
        R-Fasad
      </span>
    </Link>
  );
}
