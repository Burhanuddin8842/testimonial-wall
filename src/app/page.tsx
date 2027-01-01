import { BiChevronRight } from "react-icons/bi";
import Link from "next/link";

const button =
  "group inline-flex items-center gap-1 rounded-full px-5 py-3 text-base font-semibold transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const chevron =
  "text-lg transition-transform duration-150 ease-out group-hover:translate-x-0.5";

const Page = () => {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-6 py-16">
      <div className="max-w-3xl">
        <p className="flex items-center gap-3 font-mono text-eyebrow font-bold uppercase text-accent">
          <span aria-hidden className="h-0.5 w-10 bg-accent" />
          My work, in their words
        </p>

        <h1 className="mt-5 font-display text-display text-ink">
          The proof is in the praise.
        </h1>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Link
            href="/wall"
            className={`${button} bg-ink text-ink-inverse hover:bg-ink/82`}
          >
            Explore the wall <BiChevronRight className={chevron} />
          </Link>
          <Link
            href="/leave-a-review"
            className={`${button} border border-black/15 text-ink hover:bg-black/5 dark:border-white/16 dark:hover:bg-white/10`}
          >
            Leave a review <BiChevronRight className={chevron} />
          </Link>
        </div>
      </div>
    </main>
  );
};

export default Page;
