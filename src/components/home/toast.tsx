"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { BiX } from "react-icons/bi";

export interface ToastProps {
  subject: string;
  message: string;
}

const TIMEOUT_MS = 5000;
const ENTER_OFFSET_PX = 32;
const DISMISS_DISTANCE_PX = 48;
const DRAG_HYSTERESIS_PX = 6;
const DECELERATION_RATE = 0.99;
const MAX_STEP_DT = 0.008;
const MAX_FRAME_DT = 0.032;

interface SpringState {
  value: number;
  velocity: number;
  target: number;
  dampingRatio: number;
  response: number;
}

interface VelocitySample {
  x: number;
  y: number;
  t: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

// Apple's exponential-decay projection (Designing Fluid Interfaces, WWDC 2018)
function project(initialVelocity: number, decelerationRate = DECELERATION_RATE): number {
  return ((initialVelocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

// Progressive resistance past a soft boundary instead of a hard stop
function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

// Convert Apple's (dampingRatio, response) into unit-mass spring integration
function stepSpring(
  spring: SpringState,
  dt: number,
  valueThreshold = 0.05,
  velocityThreshold = 0.5,
): boolean {
  const omega = (2 * Math.PI) / Math.max(spring.response, 0.05);
  const stiffness = omega * omega;
  const damping = 2 * spring.dampingRatio * omega;

  let remaining = Math.min(dt, MAX_FRAME_DT);
  while (remaining > 0) {
    const step = Math.min(remaining, MAX_STEP_DT);
    const displacement = spring.value - spring.target;
    const acceleration = -stiffness * displacement - damping * spring.velocity;
    spring.velocity += acceleration * step;
    spring.value += spring.velocity * step;
    remaining -= step;
  }

  const settled =
    Math.abs(spring.value - spring.target) < valueThreshold &&
    Math.abs(spring.velocity) < velocityThreshold;
  if (settled) {
    spring.value = spring.target;
    spring.velocity = 0;
  }
  return settled;
}

function computeReleaseVelocity(samples: VelocitySample[]): { vx: number; vy: number } {
  if (samples.length < 2) return { vx: 0, vy: 0 };
  const first = samples[0];
  const last = samples[samples.length - 1];
  const dt = (last.t - first.t) / 1000;
  if (dt <= 0.001) return { vx: 0, vy: 0 };
  return {
    vx: (last.x - first.x) / dt,
    vy: (last.y - first.y) / dt,
  };
}

export function Toast({ subject, message }: ToastProps) {
  const [mounted, setMounted] = useState(true);

  const cardRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);

  const reducedMotionRef = useRef(false);
  const reducedTransparencyRef = useRef(false);
  const dismissingRef = useRef(false);
  const pausedRef = useRef(false);
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);
  const tabHiddenRef = useRef(false);
  const remainingMsRef = useRef(TIMEOUT_MS);

  // Independent X, Y, and opacity springs (Apple §3 & §4)
  const ySpringRef = useRef<SpringState>({
    value: ENTER_OFFSET_PX,
    velocity: 0,
    target: 0,
    dampingRatio: 1.0,
    response: 0.38,
  });
  const xSpringRef = useRef<SpringState>({
    value: 0,
    velocity: 0,
    target: 0,
    dampingRatio: 1.0,
    response: 0.34,
  });
  const opacitySpringRef = useRef<SpringState>({
    value: 0,
    velocity: 0,
    target: 1,
    dampingRatio: 1.0,
    response: 0.28,
  });

  // Direct manipulation drag state (1:1 tracking from grab offset)
  const dragRef = useRef<{
    active: boolean;
    committed: boolean;
    pointerId: number;
    grabOffsetX: number;
    grabOffsetY: number;
    samples: VelocitySample[];
  }>({
    active: false,
    committed: false,
    pointerId: -1,
    grabOffsetX: 0,
    grabOffsetY: 0,
    samples: [],
  });

  const syncPauseState = useCallback(() => {
    pausedRef.current =
      hoveredRef.current ||
      focusedRef.current ||
      dragRef.current.active ||
      tabHiddenRef.current ||
      dismissingRef.current;
  }, []);

  const applyFrameStyles = useCallback(() => {
    const card = cardRef.current;
    if (card) {
      const opacity = clamp(opacitySpringRef.current.value, 0, 1);
      card.style.opacity = `${opacity}`;

      if (reducedMotionRef.current) {
        card.style.transform = "none";
        card.style.filter = "none";
      } else {
        const y = ySpringRef.current.value;
        const x = xSpringRef.current.value;
        const dragDim = y > 0 ? clamp(y / 140, 0, 1) * 0.035 : 0;
        const scale = 0.96 + 0.04 * opacity - dragDim;
        card.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;

        // Materialize glass surface on enter/exit, then drop filter when crisp at rest
        if (!reducedTransparencyRef.current && opacity < 0.995 && !dragRef.current.active) {
          const blurPx = (1 - opacity) * 6;
          card.style.filter = `blur(${blurPx.toFixed(2)}px)`;
        } else {
          card.style.filter = "";
        }
      }
    }

    if (progressRef.current) {
      const ratio = clamp(remainingMsRef.current / TIMEOUT_MS, 0, 1);
      progressRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
  }, []);

  const tickRef = useRef<(now: number) => void>(() => {});

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    lastFrameRef.current = performance.now();
    rafRef.current = requestAnimationFrame((now) => tickRef.current(now));
  }, []);

  const triggerDismiss = useCallback(
    (initialVelocityY = 0) => {
      if (dismissingRef.current) return;
      dismissingRef.current = true;
      syncPauseState();

      if (reducedMotionRef.current) {
        opacitySpringRef.current.target = 0;
        opacitySpringRef.current.dampingRatio = 1.0;
        opacitySpringRef.current.response = 0.18;
      } else {
        const cardHeight = cardRef.current?.offsetHeight ?? 84;
        // Symmetric exit: leave along the same bottom edge the toast entered from
        ySpringRef.current.target = Math.max(cardHeight + 32, ySpringRef.current.value + 40);
        ySpringRef.current.velocity = initialVelocityY;
        ySpringRef.current.dampingRatio = 1.0;
        ySpringRef.current.response = 0.3;

        xSpringRef.current.target = 0;
        xSpringRef.current.dampingRatio = 1.0;
        xSpringRef.current.response = 0.28;

        opacitySpringRef.current.target = 0;
        opacitySpringRef.current.dampingRatio = 1.0;
        opacitySpringRef.current.response = 0.22;
      }

      startLoop();
    },
    [startLoop, syncPauseState],
  );

  useEffect(() => {
    tickRef.current = (now: number) => {
      rafRef.current = null;
      const dt = Math.max(0, Math.min((now - lastFrameRef.current) / 1000, MAX_FRAME_DT));
      lastFrameRef.current = now;

      let needsNextFrame = false;

      // Advance the 5-second auto-dismiss timer when active
      if (!pausedRef.current && !dismissingRef.current) {
        remainingMsRef.current = Math.max(0, remainingMsRef.current - dt * 1000);
        if (remainingMsRef.current <= 0) {
          triggerDismiss(0);
        } else {
          needsNextFrame = true;
        }
      }

      // Advance springs unless the pointer is currently driving position 1:1
      if (!dragRef.current.active) {
        const ySettled = reducedMotionRef.current
          ? true
          : stepSpring(ySpringRef.current, dt);
        const xSettled = reducedMotionRef.current
          ? true
          : stepSpring(xSpringRef.current, dt);
        const opacitySettled = stepSpring(opacitySpringRef.current, dt, 0.002, 0.02);

        if (!ySettled || !xSettled || !opacitySettled) {
          needsNextFrame = true;
        }
      } else {
        // Keep opacity responsive while dragging
        const opacitySettled = stepSpring(opacitySpringRef.current, dt, 0.002, 0.02);
        if (!opacitySettled) {
          needsNextFrame = true;
        }
      }

      applyFrameStyles();

      if (dismissingRef.current && opacitySpringRef.current.value <= 0.015) {
        setMounted(false);
        return;
      }

      if (needsNextFrame) {
        rafRef.current = requestAnimationFrame((nextNow) => tickRef.current(nextNow));
      }
    };
  }, [applyFrameStyles, triggerDismiss]);

  // Reset timeout and gently re-present if subject/message updates in place
  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const transparencyQuery = window.matchMedia("(prefers-reduced-transparency: reduce)");
    reducedMotionRef.current = motionQuery.matches;
    reducedTransparencyRef.current = transparencyQuery.matches;

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
      applyFrameStyles();
    };
    const handleTransparencyChange = (e: MediaQueryListEvent) => {
      reducedTransparencyRef.current = e.matches;
      applyFrameStyles();
    };
    const handleVisibilityChange = () => {
      tabHiddenRef.current = document.hidden;
      syncPauseState();
      if (!document.hidden && !dismissingRef.current) {
        startLoop();
      }
    };

    motionQuery.addEventListener("change", handleMotionChange);
    transparencyQuery.addEventListener("change", handleTransparencyChange);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    dismissingRef.current = false;
    remainingMsRef.current = TIMEOUT_MS;
    if (reducedMotionRef.current) {
      ySpringRef.current.value = 0;
      ySpringRef.current.target = 0;
      xSpringRef.current.value = 0;
      xSpringRef.current.target = 0;
      opacitySpringRef.current.value = 0;
      opacitySpringRef.current.target = 1;
      opacitySpringRef.current.response = 0.2;
    } else {
      ySpringRef.current.value = ENTER_OFFSET_PX;
      ySpringRef.current.velocity = 0;
      ySpringRef.current.target = 0;
      ySpringRef.current.dampingRatio = 1.0;
      ySpringRef.current.response = 0.38;
      xSpringRef.current.value = 0;
      xSpringRef.current.velocity = 0;
      xSpringRef.current.target = 0;
      opacitySpringRef.current.value = 0;
      opacitySpringRef.current.velocity = 0;
      opacitySpringRef.current.target = 1;
      opacitySpringRef.current.response = 0.28;
    }

    syncPauseState();
    applyFrameStyles();
    startLoop();

    return () => {
      motionQuery.removeEventListener("change", handleMotionChange);
      transparencyQuery.removeEventListener("change", handleTransparencyChange);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [subject, message, applyFrameStyles, startLoop, syncPauseState]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (reducedMotionRef.current || dismissingRef.current) return;
    if ((e.target as HTMLElement).closest("button")) return;

    e.currentTarget.setPointerCapture(e.pointerId);

    // Grab from the current presentation value so mid-flight grabs never jump
    const now = performance.now();
    dragRef.current = {
      active: true,
      committed: false,
      pointerId: e.pointerId,
      grabOffsetX: e.clientX - xSpringRef.current.value,
      grabOffsetY: e.clientY - ySpringRef.current.value,
      samples: [{ x: e.clientX, y: e.clientY, t: now }],
    };

    // Freeze velocity cleanly while the pointer owns the element
    xSpringRef.current.velocity = 0;
    ySpringRef.current.velocity = 0;
    syncPauseState();
    startLoop();
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    const rawX = e.clientX - drag.grabOffsetX;
    const rawY = e.clientY - drag.grabOffsetY;

    if (!drag.committed) {
      if (Math.hypot(rawX - xSpringRef.current.value, rawY - ySpringRef.current.value) < DRAG_HYSTERESIS_PX) {
        return;
      }
      drag.committed = true;
    }

    const now = performance.now();
    drag.samples.push({ x: e.clientX, y: e.clientY, t: now });
    // Keep only the last ~100ms for responsive release velocity
    while (drag.samples.length > 2 && now - drag.samples[0].t > 100) {
      drag.samples.shift();
    }

    // Horizontal drag and upward drag rubber-band softly; downward tracks 1:1 to dismiss
    const cardWidth = cardRef.current?.offsetWidth ?? 340;
    const cardHeight = cardRef.current?.offsetHeight ?? 84;
    xSpringRef.current.value = rubberband(rawX, cardWidth * 0.45);
    ySpringRef.current.value = rawY < 0 ? rubberband(rawY, cardHeight * 0.9) : rawY;

    // Hint toward dismissal with progressive opacity fade as user drags downward
    opacitySpringRef.current.target = rawY > 0 ? clamp(1 - rawY / 160, 0.35, 1) : 1;
    applyFrameStyles();
  };

  const endDrag = (e: ReactPointerEvent<HTMLDivElement>, cancelled = false) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const { vx, vy } = computeReleaseVelocity(drag.samples);
    const currentY = ySpringRef.current.value;
    const currentX = xSpringRef.current.value;
    const wasCommitted = drag.committed;

    drag.active = false;
    drag.committed = false;
    drag.pointerId = -1;
    drag.samples = [];

    if (!cancelled && wasCommitted) {
      const projectedY = currentY + project(vy);
      if (projectedY > DISMISS_DISTANCE_PX) {
        triggerDismiss(vy);
        return;
      }
    }

    // Snap back with velocity handoff and subtle bounce because the gesture carried momentum
    const hasMomentum = Math.abs(vy) > 120 || Math.abs(vx) > 120;
    ySpringRef.current.target = 0;
    ySpringRef.current.velocity = currentY < 0 ? vy * 0.35 : vy;
    ySpringRef.current.dampingRatio = hasMomentum ? 0.8 : 1.0;
    ySpringRef.current.response = 0.35;

    xSpringRef.current.target = 0;
    xSpringRef.current.velocity = vx * 0.35;
    xSpringRef.current.dampingRatio = hasMomentum ? 0.82 : 1.0;
    xSpringRef.current.response = 0.32;
    xSpringRef.current.value = currentX;

    opacitySpringRef.current.target = 1;
    opacitySpringRef.current.dampingRatio = 1.0;
    opacitySpringRef.current.response = 0.24;

    syncPauseState();
    startLoop();
  };

  if (!mounted) return null;

  return (
    <div className="pointer-events-none fixed right-4 bottom-4 left-4 z-50 flex justify-center sm:right-6 sm:bottom-6 sm:left-auto sm:justify-end">
      <div
        ref={cardRef}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        onPointerEnter={() => {
          hoveredRef.current = true;
          syncPauseState();
        }}
        onPointerLeave={() => {
          hoveredRef.current = false;
          syncPauseState();
          startLoop();
        }}
        onFocusCapture={() => {
          focusedRef.current = true;
          syncPauseState();
        }}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            focusedRef.current = false;
            syncPauseState();
            startLoop();
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(e) => endDrag(e, false)}
        onPointerCancel={(e) => endDrag(e, true)}
        style={{
          opacity: 0,
          transform: `translate3d(0, ${ENTER_OFFSET_PX}px, 0) scale(0.96)`,
        }}
        className="glass pointer-events-auto relative w-full max-w-sm touch-none overflow-hidden rounded-2xl border border-white/70 bg-white/75 p-4 text-ink shadow-[0_1px_0_rgba(255,255,255,0.8)_inset,0_4px_16px_-4px_rgba(11,11,15,0.1),0_20px_44px_-16px_rgba(11,11,15,0.18)] backdrop-blur-xl backdrop-saturate-150 select-none contrast-more:border-ink/40 contrast-more:bg-white contrast-more:backdrop-blur-none dark:border-white/12 dark:bg-[#181a24]/80 dark:shadow-[0_1px_0_rgba(255,255,255,0.09)_inset,0_8px_24px_-6px_rgba(0,0,0,0.45),0_24px_48px_-16px_rgba(0,0,0,0.65)] dark:contrast-more:bg-[#161821]"
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden
            className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent shadow-[0_0_0_3px_rgba(147,51,234,0.15)] dark:shadow-[0_0_0_3px_rgba(183,148,255,0.22)]"
          />

          <div className="min-w-0 flex-1">
            <p className="text-label font-semibold tracking-[-0.01em] text-ink">
              {subject}
            </p>
            <p className="mt-0.5 text-[0.875rem] leading-[1.45] tracking-[0.005em] text-ink/75">
              {message}
            </p>
          </div>

          <button
            type="button"
            onClick={() => triggerDismiss(0)}
            aria-label="Dismiss notification"
            className="-mt-1 -mr-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-ink/60 transition-[background-color,color,transform] duration-100 ease-out hover:bg-black/6 hover:text-ink active:scale-[0.92] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent dark:hover:bg-white/10"
          >
            <BiX aria-hidden className="text-lg" />
          </button>
        </div>

        <span
          aria-hidden
          ref={progressRef}
          className="absolute right-0 bottom-0 left-0 h-[2px] origin-left bg-accent/70"
        />
      </div>
    </div>
  );
}

export default Toast;
