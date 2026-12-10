"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { AnimatePresence, motion, useAnimate, type AnimationPlaybackControls } from "framer-motion";

const KEY = "kabatas-intro";
const SMOOTH: [number, number, number, number] = [0.65, 0, 0.35, 1];
const OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const TIP = 7;

export const introScript = `try{if(sessionStorage.getItem("${KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="skip"}catch(e){document.documentElement.dataset.intro="skip"}`;

type Phase = "intro" | "done";
const IntroCtx = createContext<{ phase: Phase; finish: () => void }>({ phase: "done", finish: () => {} });
const subscribeNever = () => () => {};

export function BrandIntroProvider({ children }: { children: ReactNode }) {
  const settled = useSyncExternalStore(subscribeNever, () => document.documentElement.dataset.intro !== undefined, () => false);
  const [finished, setFinished] = useState(false);
  const finish = useCallback(() => setFinished(true), []);
  const phase: Phase = settled || finished ? "done" : "intro";
  const value = useMemo(() => ({ phase, finish }), [phase, finish]);

  useEffect(() => {
    const root = document.documentElement;
    if (phase === "done") {
      root.dataset.intro ??= "done";
      return;
    }
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {}
    root.style.overflow = "hidden";
    const skip = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key === "Tab") return;
      finish();
    };
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);
    const failsafe = setTimeout(finish, 6000);
    return () => {
      clearTimeout(failsafe);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
      root.style.overflow = "";
    };
  }, [phase, finish]);

  return <IntroCtx.Provider value={value}>{children}</IntroCtx.Provider>;
}

function Scales({ size, hidden }: { size: number; hidden?: boolean }) {
  const p = {
    pathLength: 1,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: hidden ? 1.6 : 2.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    ...(hidden && { strokeDasharray: 1, strokeDashoffset: 1 }),
  };
  return (
    <svg
      width={size}
      height={size * (40 / 48)}
      viewBox="0 0 48 40"
      overflow="visible"
      className="text-nav-accent"
      aria-hidden
    >
      <path {...p} className="s-base" d="M24 35 H15" />
      <path {...p} className="s-base" d="M24 35 H33" />
      <path {...p} className="s-pillar" d="M24 35 V6" />
      <g className="s-beam" style={{ transformBox: "view-box", transformOrigin: "24px 9px" }}>
        <path {...p} className="s-arm" d="M24 9 H6" />
        <path {...p} className="s-arm" d="M24 9 H42" />
        <g className="s-pan" style={{ transformBox: "view-box", transformOrigin: "6px 9px" }}>
          <path {...p} className="s-left" d="M6 9 L2 21" />
          <path {...p} className="s-left" d="M6 9 L10 21" />
          <path {...p} className="s-left" d="M1 21 Q6 28 11 21" />
        </g>
        <g className="s-pan" style={{ transformBox: "view-box", transformOrigin: "42px 9px" }}>
          <path {...p} className="s-right" d="M42 9 L38 21" />
          <path {...p} className="s-right" d="M42 9 L46 21" />
          <path {...p} className="s-right" d="M37 21 Q42 28 47 21" />
        </g>
      </g>
    </svg>
  );
}

export function NavLogo({ wordmarkClass = "" }: { wordmarkClass?: string }) {
  return (
    <span className="flex items-center gap-2.5 font-display text-2xl font-bold leading-tight text-ink">
      <Scales size={26} />
      <span className={`pb-0.5 ${wordmarkClass}`}>KaBatas</span>
    </span>
  );
}

export function Preloader() {
  const { phase, finish } = useContext(IntroCtx);
  return (
    <AnimatePresence>
      {phase === "intro" && (
        <motion.div
          key="preloader"
          aria-hidden
          className="kb-preloader fixed inset-0 z-[100]"
          exit={{ opacity: 0, pointerEvents: "none", transition: { duration: 0.55, ease: SMOOTH } }}
        >
          <IntroSequence onDone={finish} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Damped pendulum physics, sampled at 60 fps. A weight lands on the left pan, then a
 *  matching one on the right, and the beam rocks back to level. The pans hang under
 *  gravity: they stay upright against the beam's tilt and sway slightly behind it. */
function swing() {
  const dt = 1 / 60;
  const wb = 2 * Math.PI * 1.1, cb = 2 * 0.34 * wb; // beam: ~0.9 s period, damped
  const wp = 2 * Math.PI * 1.7, cp = 2 * 0.22 * wp; // pans: shorter pendulums
  let th = 0, vb = 0, ps = 0, vp = 0, t = 0;
  const beam = [0], pan = [0];
  while (t < 0.5 || t < 4 && (Math.abs(th) > 0.3 || Math.abs(vb) > 2 || Math.abs(ps) > 0.3 || Math.abs(vp) > 2)) {
    const target = t < 0.5 ? -TIP : 0;
    const ab = -wb * wb * (th - target) - cb * vb;
    const ap = -wp * wp * ps - cp * vp - 0.6 * ab;
    vb += ab * dt; th += vb * dt;
    vp += ap * dt; ps += vp * dt;
    t += dt;
    beam.push(th);
    pan.push(ps - th);
  }
  beam.push(0);
  pan.push(0);
  return { beam, pan, duration: t + dt };
}

function IntroSequence({ onDone }: { onDone: () => void }) {
  const [scope, animate] = useAnimate<HTMLDivElement>();

  useEffect(() => {
    let cancelled = false;
    const running: AnimationPlaybackControls[] = [];
    const run = (...args: Parameters<typeof animate>) => {
      const c = animate(...args);
      running.push(c);
      return c;
    };
    const draw = (sel: string, delay: number, duration: number, ease = SMOOTH) =>
      run(sel, { strokeDashoffset: [1, 0] }, { duration, ease, delay: (i: number) => delay + i * 0.06 });

    const k = Math.min(3.4, Math.max(1.8, (window.innerWidth * 0.6) / 170));
    run(".s-logo", { scale: k }, { duration: 0 });

    (async () => {
      draw(".s-base", 0.2, 0.4);
      draw(".s-pillar", 0.4, 0.5);
      draw(".s-arm", 0.75, 0.4, OUT);
      draw(".s-left", 1.0, 0.35);
      draw(".s-right", 1.35, 0.35);

      const { beam, pan, duration } = swing();
      const linear = { duration, ease: "linear" as const, delay: 1.6 };
      await Promise.all([run(".s-beam", { rotate: beam }, linear), run(".s-pan", { rotate: pan }, linear)]);
      if (!cancelled) onDone();
    })();

    return () => {
      cancelled = true;
      running.forEach((c) => c.stop());
    };
  }, [animate, onDone]);

  return (
    <div ref={scope} className="flex h-full items-center justify-center">
      <div className="s-backdrop absolute inset-0 bg-nav-bg" />
      <span className="s-logo relative flex">
        <Scales size={30} hidden />
      </span>
    </div>
  );
}
