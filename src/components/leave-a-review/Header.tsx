const Header = () => {
  return (
    <header>
      <p className="flex items-center gap-3 font-mono text-eyebrow font-bold uppercase text-accent">
        <span aria-hidden className="h-0.5 w-10 bg-accent" />
        Leave a review
      </p>

      <h1 className="mt-5 font-display text-display text-ink">
        How was it working together?
      </h1>

      <p className="mt-6 max-w-md text-lead text-muted-foreground">
        Honest feedback helps future clients know what to expect. A few
        thoughtful sentences are more than enough.
      </p>
    </header>
  );
};

export default Header;
