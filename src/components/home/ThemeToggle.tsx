"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";

type Theme = "light" | "dark";
type ThemeSnapshot = Theme | "unknown";

const THEME_STORAGE_KEY = "theme";
const LIGHT_THEME_COLOR = "#f8f9fb";
const DARK_THEME_COLOR = "#0c0d12";
const TRANSITION_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const REVEAL_DURATION_MS = 560;
const FALLBACK_DURATION_MS = 420;

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
  skipTransition: () => void;
}

type DocumentWithVT = Document & {
  startViewTransition?: (callback: () => void) => ViewTransitionLike;
};

function updateThemeMeta(theme: Theme) {
  const color = theme === "dark" ? DARK_THEME_COLOR : LIGHT_THEME_COLOR;
  const metas = document.querySelectorAll('meta[name="theme-color"]');
  if (metas.length === 0) {
    const meta = document.createElement("meta");
    meta.name = "theme-color";
    meta.content = color;
    document.head.appendChild(meta);
    return;
  }
  metas.forEach((meta) => {
    meta.setAttribute("content", color);
  });
}

function applyThemeToDOM(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
  updateThemeMeta(theme);
}

function getCurrentDOMTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

// Subscribe directly to the .dark class on <html> so React stays in sync without setState in useEffect
function subscribeToTheme(onStoreChange: () => void) {
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

const getServerSnapshot = (): ThemeSnapshot => "unknown";

export default function ThemeToggle() {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getCurrentDOMTheme,
    getServerSnapshot
  );
  const buttonRef = useRef<HTMLButtonElement>(null);
  const iconWrapRef = useRef<HTMLSpanElement>(null);
  const activeTransitionRef = useRef<ViewTransitionLike | null>(null);
  const fallbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    // Follow OS theme changes smoothly if the user hasn't picked a manual theme
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemChange = (event: MediaQueryListEvent) => {
      try {
        const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
        if (stored === "light" || stored === "dark") return;
      } catch {
        // Storage unavailable; still follow system preference
      }

      const next: Theme = event.matches ? "dark" : "light";
      const root = document.documentElement;
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
      }
      root.classList.add("theme-transitioning");
      applyThemeToDOM(next);
      fallbackTimerRef.current = window.setTimeout(() => {
        root.classList.remove("theme-transitioning");
        fallbackTimerRef.current = null;
      }, FALLBACK_DURATION_MS + 40);
    };

    media.addEventListener("change", handleSystemChange);
    return () => {
      media.removeEventListener("change", handleSystemChange);
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
      }
    };
  }, []);

  const animateIconSettle = (next: Theme, reducedMotion: boolean) => {
    if (reducedMotion || !iconWrapRef.current) return;
    iconWrapRef.current.animate(
      [
        { transform: `rotate(${next === "dark" ? -50 : 50}deg) scale(0.72)` },
        { transform: "rotate(0deg) scale(1)" },
      ],
      {
        duration: 420,
        easing: TRANSITION_EASE,
      }
    );
  };

  const handleToggle = () => {
    const current = getCurrentDOMTheme();
    const next: Theme = current === "dark" ? "light" : "dark";
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors (e.g. private browsing restrictions)
    }

    const commitTheme = () => {
      applyThemeToDOM(next);
    };

    const doc = document as DocumentWithVT;

    if (typeof doc.startViewTransition === "function") {
      // Always allow interrupting an in-flight transition cleanly
      if (activeTransitionRef.current) {
        try {
          activeTransitionRef.current.skipTransition();
        } catch {
          // Already finished or skipped
        }
        activeTransitionRef.current = null;
      }

      const rect = buttonRef.current?.getBoundingClientRect();
      const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
      const y = rect ? rect.top + rect.height / 2 : 0;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      // Freeze CSS transitions only while the View Transition captures the crisp after snapshot
      const root = document.documentElement;
      root.classList.remove("theme-transitioning");
      root.dataset.vt = "true";
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }

      const transition = doc.startViewTransition(() => {
        commitTheme();
      });
      activeTransitionRef.current = transition;

      transition.ready
        .then(() => {
          delete root.dataset.vt;
          animateIconSettle(next, reducedMotion);
          if (reducedMotion) return;

          root.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: REVEAL_DURATION_MS,
              easing: TRANSITION_EASE,
              pseudoElement: "::view-transition-new(root)",
            }
          );
        })
        .catch(() => {
          delete root.dataset.vt;
        });

      transition.finished
        .finally(() => {
          delete root.dataset.vt;
          if (activeTransitionRef.current === transition) {
            activeTransitionRef.current = null;
          }
        })
        .catch(() => {});

      return;
    }

    // Fallback for browsers without View Transitions: smooth CSS cross-fade including glows
    const root = document.documentElement;
    if (fallbackTimerRef.current !== null) {
      window.clearTimeout(fallbackTimerRef.current);
    }
    root.classList.add("theme-transitioning");
    commitTheme();
    animateIconSettle(next, reducedMotion);

    fallbackTimerRef.current = window.setTimeout(() => {
      root.classList.remove("theme-transitioning");
      fallbackTimerRef.current = null;
    }, FALLBACK_DURATION_MS + 40);
  };

  const label =
    theme === "unknown"
      ? "Toggle color theme"
      : theme === "dark"
        ? "Switch to light mode"
        : "Switch to dark mode";

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={handleToggle}
      aria-label={label}
      aria-pressed={theme === "unknown" ? undefined : theme === "dark"}
      title={label}
      className="group relative inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink/80 transition-[background-color,color,transform] duration-150 ease-out hover:bg-black/6 hover:text-ink active:scale-[0.92] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent dark:text-ink/80 dark:hover:bg-white/10 dark:hover:text-ink"
    >
      <span
        ref={iconWrapRef}
        className="relative inline-flex size-[18px] items-center justify-center"
      >
        <HugeiconsIcon
          icon={Moon02Icon}
          strokeWidth={1.9}
          aria-hidden="true"
          className="absolute inset-0 size-[18px] scale-100 rotate-0 opacity-100 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] dark:scale-50 dark:-rotate-90 dark:opacity-0"
        />
        <HugeiconsIcon
          icon={Sun03Icon}
          strokeWidth={1.9}
          aria-hidden="true"
          className="absolute inset-0 size-[18px] scale-50 rotate-90 opacity-0 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] dark:scale-100 dark:rotate-0 dark:opacity-100"
        />
      </span>
    </button>
  );
}
