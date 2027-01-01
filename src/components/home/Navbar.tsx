import Image from "next/image";
import Link from "next/link";
import ThemeToggle from "./ThemeToggle";

const pill =
  "inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-semibold transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const Navbar = () => {
  return (
    <header className="sticky top-0 z-50 px-3 pt-3">
      <nav className="glass mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-2xl border border-white/60 bg-white/70 px-3 py-2 shadow-sm backdrop-blur-xl backdrop-saturate-150 dark:border-white/10 dark:bg-[#161821]/68 dark:shadow-[0_1px_0_rgba(255,255,255,0.08)_inset,0_10px_30px_-12px_rgba(0,0,0,0.6)]">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Image
            src="/Burhanuddin.webp"
            alt=""
            width={40}
            height={40}
            className="rounded-lg"
          />
          <span className="text-wordmark font-bold text-ink">
            Burhanuddin&apos;s{" "}
            <span className="hidden sm:inline">Praise Wall</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/wall"
            className={`${pill} hidden text-ink hover:bg-black/5 dark:hover:bg-white/10 sm:inline-flex`}
          >
            View reviews
          </Link>
          
          <Link
            href="/leave-a-review"
            className={`${pill} bg-ink text-ink-inverse hover:bg-ink/82`}
          >
            Leave a review
          </Link>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
