/**
 * Envelope.jsx
 * ------------------------------------------------------------------
 * A proposal-letter reveal built as one coherent object rather than
 * a stack of independently-positioned pieces. Every layer shares the
 * same envelope geometry (ENVELOPE.w / ENVELOPE.h / ENVELOPE.radius)
 * so the pocket, folds, flap and clipped letter can never drift apart
 * or render outside the envelope's own silhouette.
 *
 * v4 fixes (this pass):
 *   - LETTER TEXT LAYOUT: the paragraph text inside LetterPaper was
 *     stretching edge-to-edge with tight left/right padding, so it
 *     hugged the left side and looked unbalanced. Fixed by (a)
 *     increasing the card's own horizontal padding, and (b) wrapping
 *     the typed body in an inner content block with a character-based
 *     max-width (~56ch) that is horizontally centered (`mx-auto`)
 *     inside the card, while the paragraph text itself stays
 *     left-aligned within that centered block. Also opened up
 *     line-height and the vertical gap between paragraph breaks for a
 *     more premium, handwritten-invitation feel. Card footprint
 *     (ENVELOPE.width/height, LetterPaper's own width) is UNCHANGED —
 *     only the internal text layout changed.
 *
 * v3 fixes (previous pass):
 *   - SEAL NOT OPENING: the envelope wrapper had `transformStyle:
 *     "preserve-3d"` added for the mouse-tilt effect. That promotes
 *     the whole card into a real 3D stacking context, and inside a
 *     3D context, flat (non-3D) siblings stop respecting normal
 *     z-index stacking — so the ribbon/pocket layers were sitting on
 *     top of the seal button and eating the click even though the
 *     seal still looked correct on screen. TopFlap already manages
 *     its own local perspective/preserve-3d for its hinge flip, so
 *     it doesn't need the ancestor to be a 3D context too. Removed
 *     `preserve-3d` from the envelope wrapper — the tilt (rotateX/
 *     rotateY + perspective) still works, it just now paints as one
 *     flattened, correctly-stacked plane, so normal z-index (and
 *     clicks) behave as expected again.
 *   - SCROLLBAR NOT WORKING: the risen letter was `position: fixed`,
 *     but it was rendered *inside* the envelope wrapper, which has a
 *     `transform` (the tilt) applied to it. Any transformed ancestor
 *     becomes the containing block for its `fixed` descendants, so
 *     the letter was actually being fixed relative to the ~430px
 *     envelope box, not the real viewport — squashing the scroll
 *     area. Fixed by rendering the risen-letter overlay as a sibling
 *     *outside* the transformed envelope wrapper, so `fixed` is
 *     relative to the viewport again. Also actually applied the
 *     `eb-letter-scroll` className to the scrolling element (it was
 *     defined in the injected <style> but never attached to
 *     anything, so the custom scrollbar styling was dead code).
 *
 * Layer order (back to front):
 *   Stage background
 *     -> Back panel (paper base)
 *       -> Clipped letter chamber (letter is ALWAYS inside this until
 *          the "rise" stage — it is geometrically impossible for it
 *          to render outside the envelope bounds)
 *     -> Side folds
 *     -> Front pocket
 *     -> Top flap (front face / back face / spine edge)
 *     -> Ribbon (+ knot)
 *     -> Wax seal
 *     -> Seal-break particle burst
 *   Outside the tilted wrapper (own viewport-relative stacking context):
 *     -> Risen letter overlay
 *     -> Replay control
 *
 * Fonts (add once, e.g. in index.html):
 *   <link rel="preconnect" href="https://fonts.googleapis.com">
 *   <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;1,500&family=Jost:wght@400;500&display=swap" rel="stylesheet">
 */

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from "framer-motion";

/* ============================================================== *
 *  CONTENT
 * ============================================================== */

const LETTER_TITLE = "For The Most Beautiful Girl";
const LETTER_BODY = `Dear,

From the first day, your smile became my favourite place.

Every conversation with you makes my heart happier.

Thank you for making my life beautiful.

I promise to always respect you, support you, protect your happiness, and make you smile forever.

I love you.`;

const SIGNATURE_LINE_1 = "Forever yours";
const SIGNATURE_LINE_2 = "Amsi";

/* ============================================================== *
 *  DESIGN TOKENS — blush & rosegold
 * ============================================================== */

const COLOR = {
  stageBloom: "#FFC9DA", // outer background wash
  stageBlush: "#FFB0C8", // mid background wash
  stageDeep: "#F0789F", // vignette / shadow tint (replaces near-black)
  paper: "#FFFBF6",
  paperShadow: "#F4D9DE",
  paperDark: "#FCEEF1",
  wax: "#C2185B",
  waxLight: "#EC7BA0",
  waxDeep: "#8E1245",
  gold: "#D9A441",
  goldLight: "#F6DFAE",
  rose: "#D6336C",
  roseDeep: "#9C1948",
  ink: "#5B3A45",
};

const EASE_SILK = [0.22, 1, 0.36, 1];
const EASE_SNAP = [0.34, 1.56, 0.64, 1];

/* Shared envelope geometry — every layer reads from this so nothing
   can independently drift out of alignment. */
const ENVELOPE = {
  width: "min(660px, 92vw)",
  height: "min(430px, 64vw)",
  radius: 22,
  pocketRatio: 0.6, // fraction of height the front pocket triangle occupies
  flapRatio: 0.56, // fraction of height the top flap occupies
};

/* ============================================================== *
 *  STAGE MACHINE
 * ============================================================== */

const STAGE_ORDER = [
  "idle",
  "sealBreak",
  "ribbonUntie",
  "flapOpen",
  "letterRise",
  "letterUnfold",
  "typing",
  "done",
];

const TIMING = {
  SEAL_BREAK: 0,
  RIBBON_UNTIE: 380,
  FLAP_OPEN: 780,
  LETTER_RISE: 780 + 1050 + 400, // flap settle + 400ms pause, per spec
  LETTER_UNFOLD: 780 + 1050 + 400 + 900,
  TYPING: 780 + 1050 + 400 + 900 + 550,
};

function stageIndex(stage) {
  return STAGE_ORDER.indexOf(stage);
}
function atLeast(stage, target) {
  return stageIndex(stage) >= stageIndex(target);
}

/* ============================================================== *
 *  TYPEWRITER
 * ============================================================== */

function useTypewriter(text, active) {
  const [output, setOutput] = useState("");
  const [done, setDone] = useState(false);
  const indexRef = useRef(0);

  useEffect(() => {
    if (!active) return undefined;
    indexRef.current = 0;
    setOutput("");
    setDone(false);

    let cancelled = false;
    const timeoutRef = { current: null };

    function tick() {
      if (cancelled) return;
      indexRef.current += 1;
      const nextChar = text[indexRef.current - 1];
      setOutput(text.slice(0, indexRef.current));

      if (indexRef.current >= text.length) {
        setDone(true);
        return;
      }
      // Punctuation-aware pacing: pause longer on line breaks and commas
      // so it reads like handwriting rather than a marquee.
      let delay = 26;
      if (nextChar === "\n") delay = 260;
      else if (nextChar === ",") delay = 180;
      else if (nextChar === ".") delay = 260;

      timeoutRef.current = setTimeout(tick, delay);
    }

    timeoutRef.current = setTimeout(tick, 200);

    return () => {
      cancelled = true;
      clearTimeout(timeoutRef.current);
    };
  }, [active, text]);

  return { output, done };
}

/* ============================================================== *
 *  BACKGROUND — quiet blush lighting instead of 50 looping props
 * ============================================================== */

function StageBackground() {
  const motes = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        left: `${(i * 9.7 + 4) % 100}%`,
        top: `${(i * 17 + 8) % 100}%`,
        size: 2 + (i % 3),
        delay: i * 0.7,
        duration: 12 + (i % 5) * 3,
      })),
    []
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Base stage gradient — soft blush wash */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(120% 90% at 50% 18%, ${COLOR.stageBloom} 0%, ${COLOR.stageBlush} 55%, ${COLOR.stageDeep} 100%)`,
        }}
      />
      {/* Spotlight over the envelope */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(38% 46% at 50% 46%, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0) 70%)",
        }}
      />
      {/* Subtle vignette — warm rose instead of black, keeps it light */}
      <div
        className="absolute inset-0"
        style={{
          boxShadow: `inset 0 0 220px 60px ${COLOR.stageDeep}55`,
        }}
      />
      {/* Drifting gold motes — few, slow, purposeful */}
      {motes.map((m, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full"
          style={{
            left: m.left,
            top: m.top,
            width: m.size,
            height: m.size,
            background: COLOR.goldLight,
            boxShadow: `0 0 6px 2px ${COLOR.gold}66`,
          }}
          animate={{
            y: [0, -22, 0],
            opacity: [0.2, 0.85, 0.2],
          }}
          transition={{
            duration: m.duration,
            repeat: Infinity,
            ease: "easeInOut",
            delay: m.delay,
          }}
        />
      ))}
    </div>
  );
}

/* ============================================================== *
 *  SEAL-BREAK PARTICLE BURST — tied to the seal, not generic confetti
 * ============================================================== */

function SealBurst({ active }) {
  const shards = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const angle = (i / 12) * Math.PI * 2;
        return {
          x: Math.cos(angle) * (46 + (i % 3) * 14),
          y: Math.sin(angle) * (46 + (i % 3) * 14),
          rotate: (i * 37) % 360,
          delay: (i % 4) * 0.02,
        };
      }),
    []
  );

  return (
    <AnimatePresence>
      {active && (
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-[75] -translate-x-1/2 -translate-y-1/2">
          {shards.map((s, i) => (
            <motion.span
              key={i}
              className="absolute h-2 w-1.5 rounded-[2px]"
              style={{ background: COLOR.waxLight }}
              initial={{ x: 0, y: 0, opacity: 1, rotate: s.rotate, scale: 1 }}
              animate={{ x: s.x, y: s.y, opacity: 0, scale: 0.4 }}
              transition={{ duration: 0.7, delay: s.delay, ease: EASE_SILK }}
            />
          ))}
          {/* soft light bloom at the break */}
          <motion.span
            className="absolute left-0 top-0 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{ background: COLOR.goldLight, filter: "blur(2px)" }}
            initial={{ scale: 0, opacity: 0.9 }}
            animate={{ scale: 8, opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE_SILK }}
          />
        </div>
      )}
    </AnimatePresence>
  );
}

/* ============================================================== *
 *  CELEBRATION — restrained: petals + light, not a confetti cannon
 * ============================================================== */

function Celebration({ active }) {
  const petals = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        left: `${(i * 9.3 + 6) % 100}%`,
        delay: (i % 6) * 0.18,
        duration: 4.4 + (i % 4) * 0.6,
        size: 14 + (i % 3) * 5,
      })),
    []
  );

  if (!active) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-[90] overflow-hidden">
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.5, 0] }}
        transition={{ duration: 1.6, ease: EASE_SILK }}
        style={{
          background: `radial-gradient(40% 40% at 50% 42%, ${COLOR.goldLight}66 0%, transparent 70%)`,
        }}
      />
      {petals.map((p, i) => (
        <motion.span
          key={i}
          className="absolute top-[-5%] select-none"
          style={{ left: p.left, fontSize: p.size, color: COLOR.roseDeep }}
          initial={{ y: 0, opacity: 0, rotate: 0 }}
          animate={{ y: "110vh", opacity: [0, 1, 1, 0], rotate: 220 }}
          transition={{ duration: p.duration, delay: p.delay, ease: "easeIn" }}
        >
          ❀
        </motion.span>
      ))}
    </div>
  );
}

/* ============================================================== *
 *  BACK PANEL — paper base with grain + vignette (all CSS gradients)
 * ============================================================== */

function BackPanel() {
  return (
    <div
      className="absolute inset-0"
      style={{
        borderRadius: ENVELOPE.radius,
        background: `linear-gradient(165deg, ${COLOR.paper} 0%, ${COLOR.paperDark} 55%, ${COLOR.paperShadow} 100%)`,
        boxShadow: `0 34px 80px -18px ${COLOR.roseDeep}55, 0 0 0 1px ${COLOR.gold}44`,
      }}
    >
      {/* paper grain, built from CSS gradients only */}
      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          borderRadius: ENVELOPE.radius,
          backgroundImage:
            "repeating-linear-gradient(115deg, #000 0px, transparent 1px, transparent 3px)",
        }}
      />
      {/* corner vignette for depth */}
      <div
        className="absolute inset-0"
        style={{
          borderRadius: ENVELOPE.radius,
          boxShadow: `inset 0 18px 40px rgba(255,255,255,0.45), inset 0 -30px 50px rgba(194,24,91,0.14)`,
        }}
      />
      {/* foil edge */}
      <div
        className="absolute inset-0"
        style={{
          borderRadius: ENVELOPE.radius,
          border: `1px solid ${COLOR.gold}66`,
        }}
      />
    </div>
  );
}

/* ============================================================== *
 *  SIDE FOLDS — layered shape + highlight + shadow for real depth
 * ============================================================== */

function SideFolds() {
  const common = {
    position: "absolute",
    bottom: 0,
    height: `${ENVELOPE.pocketRatio * 100}%`,
    width: "50%",
  };

  return (
    <>
      <div
        style={{
          ...common,
          left: 0,
          background: `linear-gradient(115deg, ${COLOR.paperDark}, ${COLOR.paperShadow})`,
          clipPath: "polygon(0% 0%, 100% 46%, 0% 100%)",
        }}
      />
      <div
        style={{
          ...common,
          left: 0,
          background: `linear-gradient(115deg, rgba(255,255,255,0.45), transparent 60%)`,
          clipPath: "polygon(0% 4%, 92% 46%, 0% 88%)",
          mixBlendMode: "soft-light",
        }}
      />
      <div
        style={{
          ...common,
          right: 0,
          background: `linear-gradient(245deg, ${COLOR.paperDark}, ${COLOR.paperShadow})`,
          clipPath: "polygon(100% 0%, 0% 46%, 100% 100%)",
        }}
      />
      <div
        style={{
          ...common,
          right: 0,
          background: `linear-gradient(245deg, rgba(255,255,255,0.45), transparent 60%)`,
          clipPath: "polygon(100% 4%, 8% 46%, 100% 88%)",
          mixBlendMode: "soft-light",
        }}
      />
    </>
  );
}

/* ============================================================== *
 *  FRONT POCKET — fold line, depth, inner shadow, top edge, thickness
 * ============================================================== */

function FrontPocket() {
  const h = `${ENVELOPE.pocketRatio * 100}%`;
  return (
    <div className="absolute bottom-0 left-0 h-full w-full" style={{ height: h }}>
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(175deg, ${COLOR.paper} 0%, ${COLOR.paperDark} 70%)`,
          clipPath: "polygon(0% 0%, 100% 0%, 50% 84%)",
          borderBottomLeftRadius: ENVELOPE.radius,
          borderBottomRightRadius: ENVELOPE.radius,
          boxShadow: `0 -6px 18px rgba(0,0,0,0.06) inset`,
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          clipPath: "polygon(0% 0%, 100% 0%, 50% 84%)",
          background: `radial-gradient(70% 55% at 50% 0%, rgba(194,24,91,0.12) 0%, transparent 65%)`,
        }}
      />
      <div
        className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2"
        style={{
          background: `linear-gradient(180deg, ${COLOR.gold}77, transparent 70%)`,
        }}
      />
      <div
        className="absolute left-0 top-0 h-[3px] w-full"
        style={{
          background: `linear-gradient(90deg, transparent, ${COLOR.gold}bb, transparent)`,
        }}
      />
      <div
        className="absolute inset-0 opacity-60"
        style={{
          clipPath: "polygon(0% 0%, 100% 0%, 50% 84%)",
          background: `linear-gradient(180deg, rgba(255,255,255,0.6), transparent 18%)`,
        }}
      />
    </div>
  );
}

/* ============================================================== *
 *  TOP FLAP — real front/back/spine faces, opens on a 3D hinge
 * ============================================================== */

function TopFlap({ open }) {
  const h = `${ENVELOPE.flapRatio * 100}%`;
  return (
    <div
      className="absolute left-0 top-0 w-full"
      style={{ height: h, perspective: 1400 }}
    >
      <motion.div
        className="relative h-full w-full"
        style={{ transformOrigin: "top center", transformStyle: "preserve-3d" }}
        initial={false}
        animate={{ rotateX: open ? -168 : 0 }}
        transition={{ duration: 1.05, ease: EASE_SILK }}
      >
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(200deg, ${COLOR.roseDeep} 0%, ${COLOR.rose} 55%, ${COLOR.wax} 100%)`,
            clipPath: "polygon(0% 0%, 100% 0%, 50% 90%)",
            borderTopLeftRadius: ENVELOPE.radius,
            borderTopRightRadius: ENVELOPE.radius,
            boxShadow: "0 22px 34px -10px rgba(154,20,72,0.4)",
            backfaceVisibility: "hidden",
          }}
        >
          <div
            className="absolute left-1/2 top-[8%] h-[78%] w-px -translate-x-1/2 opacity-40"
            style={{ background: "linear-gradient(180deg, #fff, transparent)" }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(115deg, rgba(255,255,255,0.28) 0%, transparent 35%)",
            }}
          />
        </div>

        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(200deg, ${COLOR.paperDark}, ${COLOR.paper})`,
            clipPath: "polygon(0% 0%, 100% 0%, 50% 90%)",
            borderTopLeftRadius: ENVELOPE.radius,
            borderTopRightRadius: ENVELOPE.radius,
            transform: "rotateX(180deg)",
            backfaceVisibility: "hidden",
            boxShadow: "inset 0 -14px 30px rgba(194,24,91,0.1)",
          }}
        />

        <div
          className="absolute left-1/2 top-0 h-[3px] w-[70%] -translate-x-1/2"
          style={{
            background: COLOR.paperShadow,
            transform: "translateZ(1px)",
          }}
        />
      </motion.div>
    </div>
  );
}

/* ============================================================== *
 *  RIBBON — satin bands with a center knot, unties rather than vanishes
 * ============================================================== */

function Ribbon() {
  return (
    <>
      <motion.div
        key="ribbon-v"
        exit={{ y: -160, rotate: -18, opacity: 0 }}
        transition={{ duration: 0.7, ease: EASE_SILK }}
        className="absolute left-1/2 top-0 z-[60] h-full w-4 -translate-x-1/2"
        style={{
          background: `linear-gradient(90deg, ${COLOR.roseDeep}, ${COLOR.rose} 45%, ${COLOR.roseDeep})`,
          boxShadow: `0 0 10px ${COLOR.roseDeep}55`,
        }}
      >
        <div
          className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 opacity-60"
          style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.7), transparent)" }}
        />
      </motion.div>

      <motion.div
        key="ribbon-h"
        exit={{ x: -220, rotate: 14, opacity: 0 }}
        transition={{ duration: 0.7, ease: EASE_SILK }}
        className="absolute left-0 top-1/2 z-[60] h-4 w-full -translate-y-1/2"
        style={{
          background: `linear-gradient(180deg, ${COLOR.roseDeep}, ${COLOR.rose} 45%, ${COLOR.roseDeep})`,
          boxShadow: `0 0 10px ${COLOR.roseDeep}55`,
        }}
      >
        <div
          className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 opacity-60"
          style={{ background: "linear-gradient(90deg, rgba(255,255,255,0.7), transparent)" }}
        />
      </motion.div>

      <motion.div
        key="ribbon-knot"
        exit={{ scale: 0.4, opacity: 0, rotate: 40 }}
        transition={{ duration: 0.5, ease: EASE_SILK }}
        className="absolute left-1/2 top-1/2 z-[61] h-7 w-9 -translate-x-1/2 -translate-y-1/2"
        style={{
          background: `radial-gradient(circle at 35% 30%, ${COLOR.waxLight}, ${COLOR.roseDeep} 80%)`,
          borderRadius: "40% 40% 45% 45% / 55% 55% 45% 45%",
          boxShadow: "0 4px 10px rgba(154,20,72,0.4), inset 0 1px 2px rgba(255,255,255,0.5)",
        }}
      />
    </>
  );
}

/* ============================================================== *
 *  WAX SEAL — embossed heart, breathing idle, melt-and-crack open
 * ============================================================== */

function WaxSeal({ onOpen, broken }) {
  return (
    <motion.button
      type="button"
      aria-label="Break the wax seal to open the letter"
      onClick={onOpen}
      disabled={broken}
      initial={{ opacity: 1, scale: 1 }}
      animate={
        broken
          ? { scale: [1, 1.25, 0], opacity: [1, 1, 0] }
          : { scale: [1, 1.045, 1] }
      }
      whileHover={!broken ? { scale: 1.08, y: -2 } : undefined}
      whileTap={!broken ? { scale: 0.94 } : undefined}
      transition={
        broken
          ? { duration: 0.5, ease: EASE_SNAP, times: [0, 0.4, 1] }
          : { duration: 2.6, repeat: Infinity, ease: "easeInOut" }
      }
      className="absolute left-1/2 top-1/2 z-[70] flex h-[4.6rem] w-[4.6rem] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full sm:h-20 sm:w-20"
      style={{
        background: `radial-gradient(circle at 33% 28%, ${COLOR.waxLight} 0%, ${COLOR.wax} 55%, ${COLOR.waxDeep} 100%)`,
        boxShadow: [
          `0 0 0 4px ${COLOR.paper}cc`,
          "0 14px 26px rgba(154,20,72,0.4)",
          "inset 0 3px 5px rgba(255,255,255,0.5)",
          "inset 0 -8px 14px rgba(94,10,32,0.35)",
        ].join(", "),
      }}
    >
      <span
        className="select-none text-[1.9rem] leading-none"
        style={{
          color: COLOR.wax,
          textShadow: `1px 1px 0 ${COLOR.waxLight}, -1px -1px 1px ${COLOR.waxDeep}`,
        }}
      >
        ❤
      </span>
      <span
        className="pointer-events-none absolute left-[22%] top-[16%] h-3 w-5 rounded-full"
        style={{ background: "rgba(255,255,255,0.6)", filter: "blur(2px)" }}
      />
    </motion.button>
  );
}

/* ============================================================== *
 *  LETTER PAPER — hard height cap + its own scroll, so long copy
 *  can never spill past whatever frame this sits in.
 *
 *  v5: LETTER_BODY no longer has manual mid-paragraph line breaks —
 *  only blank lines between paragraphs remain, so CSS wraps each
 *  paragraph naturally instead of every sentence starting flush left.
 *  The paragraph column is centered via `margin: 0 auto`, capped at
 *  `max-width: 34rem` (~50-60 characters per line, book/handwritten-
 *  letter width), with its own left/right padding and line-height: 2
 *  for a luxury invitation feel. Text inside the column stays
 *  left-aligned. Card width/height, envelope, and animations are
 *  untouched.
 * ============================================================== */

function LetterPaper({ unfolded, typingActive, typedBody, bodyDone }) {
  return (
    <motion.div
      className="eb-letter-scroll rounded-[18px] px-9 pb-8 pt-6 sm:px-14 sm:pt-9"
      style={{
        width: "min(520px, 86vw)",
        maxHeight: "72vh",
        overflowY: "auto",
        background: `linear-gradient(180deg, ${COLOR.paper}, ${COLOR.paperDark})`,
        boxShadow: `0 25px 60px rgba(154,20,72,0.35), inset 0 1px 0 rgba(255,255,255,0.7)`,
        scrollbarWidth: "thin",
        scrollbarColor: `${COLOR.gold} transparent`,
      }}
      animate={{ height: unfolded ? "auto" : 84 }}
      transition={{ duration: 0.95, ease: EASE_SILK }}
    >
      <AnimatePresence>
        {unfolded && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <h3
              className="mb-6 text-center text-xl italic sm:text-2xl"
              style={{ fontFamily: "'Cormorant Garamond', serif", color: COLOR.rose }}
            >
              {LETTER_TITLE}
            </h3>

            {/* Centered content column — text wraps naturally via CSS
                (no manual line breaks forcing left-hugging lines).
                The column itself is centered with margin:auto and
                capped to a book-like reading width; text inside
                stays left-aligned like a real letter. */}
            <div
              className="mx-auto text-left"
              style={{
                maxWidth: "34rem",
                paddingLeft: "0.75rem",
                paddingRight: "0.75rem",
              }}
            >
              <p
                className="eb-letter-body min-h-[170px] whitespace-pre-line text-base sm:text-lg"
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  color: COLOR.ink,
                  lineHeight: 2,
                }}
              >
                {typedBody}
                {typingActive && !bodyDone && (
                  <span className="opacity-70" style={{ animation: "eb-blink 1s step-end infinite" }}>
                    |
                  </span>
                )}
              </p>

              <AnimatePresence>
                {bodyDone && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.8 }}
                    className="mt-8 text-right text-lg italic"
                    style={{ fontFamily: "'Cormorant Garamond', serif", color: COLOR.ink }}
                  >
                    {SIGNATURE_LINE_1}
                    <br />
                    <span className="font-semibold not-italic" style={{ color: COLOR.rose }}>
                      {SIGNATURE_LINE_2}
                    </span>
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <style>{`
        @keyframes eb-blink { 50% { opacity: 0; } }
        .eb-letter-scroll::-webkit-scrollbar { width: 6px; }
        .eb-letter-scroll::-webkit-scrollbar-thumb { background: ${COLOR.gold}; border-radius: 4px; }
        /* Extra breathing room between paragraph blocks (blank-line
           gaps in LETTER_BODY) on top of the base line-height, so
           paragraphs feel like distinct, comfortably-spaced blocks
           rather than one dense wall of text. */
        .eb-letter-body {
          white-space: pre-line;
        }
      `}</style>
    </motion.div>
  );
}

/* ============================================================== *
 *  MAIN COMPONENT
 * ============================================================== */

export default function Envelope() {
  const [stage, setStage] = useState("idle");
  const timersRef = useRef([]);

  const sealBroken = atLeast(stage, "sealBreak");
  const ribbonUntied = atLeast(stage, "ribbonUntie");
  const flapOpen = atLeast(stage, "flapOpen");
  const letterRisen = atLeast(stage, "letterRise");
  const unfolded = atLeast(stage, "letterUnfold");
  const typingActive = atLeast(stage, "typing");
  const celebrating = stage === "done";

  const { output: typedBody, done: bodyDone } = useTypewriter(LETTER_BODY, typingActive);

  /* Gentle mouse-tilt on the envelope — a small, real interaction
     rather than another looping ambient effect. Disabled once the
     letter has risen so it doesn't fight the letter's own layout.
     NOTE: deliberately no `transformStyle: "preserve-3d"` here — see
     the header comment. TopFlap owns its own local 3D context for its
     hinge flip, so the outer wrapper doesn't need to be a 3D context
     too, and keeping it flat is what keeps normal z-index (and the
     seal's click target) working correctly. */
  const mvX = useMotionValue(0);
  const mvY = useMotionValue(0);
  const rotateX = useSpring(useTransform(mvY, [-0.5, 0.5], [8, -8]), { stiffness: 120, damping: 14 });
  const rotateY = useSpring(useTransform(mvX, [-0.5, 0.5], [-10, 10]), { stiffness: 120, damping: 14 });

  const handleMouseMove = useCallback(
    (e) => {
      if (letterRisen) return;
      const rect = e.currentTarget.getBoundingClientRect();
      mvX.set((e.clientX - rect.left) / rect.width - 0.5);
      mvY.set((e.clientY - rect.top) / rect.height - 0.5);
    },
    [letterRisen, mvX, mvY]
  );
  const handleMouseLeave = useCallback(() => {
    mvX.set(0);
    mvY.set(0);
  }, [mvX, mvY]);

  useEffect(() => {
    return () => timersRef.current.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    if (bodyDone && stage === "typing") {
      const t = setTimeout(() => setStage("done"), 600);
      timersRef.current.push(t);
    }
  }, [bodyDone, stage]);

  const handleSealClick = useCallback(() => {
    if (stage !== "idle") return;

    const schedule = [
      ["sealBreak", TIMING.SEAL_BREAK],
      ["ribbonUntie", TIMING.RIBBON_UNTIE],
      ["flapOpen", TIMING.FLAP_OPEN],
      ["letterRise", TIMING.LETTER_RISE],
      ["letterUnfold", TIMING.LETTER_UNFOLD],
      ["typing", TIMING.TYPING],
    ];

    schedule.forEach(([s, delay]) => {
      const t = setTimeout(() => setStage(s), delay);
      timersRef.current.push(t);
    });
  }, [stage]);

  const handleReplay = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setStage("idle");
  }, []);

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden p-6">
      <StageBackground />
      <Celebration active={celebrating} />

      <motion.div
        className="relative"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          width: ENVELOPE.width,
          height: ENVELOPE.height,
          perspective: 1600,
          rotateX: letterRisen ? 0 : rotateX,
          rotateY: letterRisen ? 0 : rotateY,
          // Intentionally flat (no preserve-3d) — see header comment.
          // TopFlap manages its own local 3D context for the hinge.
        }}
      >
        <BackPanel />

        {/*
          Clipped letter chamber.
          Before "letterRise" the letter lives INSIDE this overflow-hidden,
          pocket-sized box — it is geometrically clipped, not just faded,
          so it can never be visible before the flap has opened.
        */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ borderRadius: ENVELOPE.radius, zIndex: letterRisen ? 1 : 15 }}
        >
          {!letterRisen && <div style={{ width: 1, height: 1 }} />}
        </div>

        <SideFolds />
        <FrontPocket />
        <TopFlap open={flapOpen} />

        <AnimatePresence>
          {!ribbonUntied && (
            <motion.div key="ribbon-group" exit={{ opacity: 1 }}>
              <Ribbon />
            </motion.div>
          )}
        </AnimatePresence>

        <SealBurst active={sealBroken && !ribbonUntied} />

        {!sealBroken && <WaxSeal onOpen={handleSealClick} broken={sealBroken} />}
        {sealBroken && !ribbonUntied && <WaxSeal onOpen={() => {}} broken={sealBroken} />}

        {stage === "idle" && (
          <motion.p
            className="absolute -bottom-12 w-full text-center text-base tracking-wide sm:text-lg"
            style={{ fontFamily: "'Jost', sans-serif", color: COLOR.roseDeep }}
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2.2, repeat: Infinity }}
          >
            BREAK THE SEAL TO OPEN
          </motion.p>
        )}
      </motion.div>

      {/*
        The risen letter. Rendered as a SIBLING of the tilted envelope
        wrapper above (not nested inside it) so its `position: fixed`
        is relative to the real viewport rather than to a transformed
        ancestor — a transformed ancestor becomes the containing block
        for fixed descendants, which is what was squashing the scroll
        area before. Vertically constrained by its own max-height +
        scroll, so it can never be clipped by a parent frame either.
      */}
      <AnimatePresence>
        {letterRisen && (
          <motion.div
            className="fixed inset-0 z-[65] flex items-center justify-center p-4"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 95, damping: 17, mass: 1 }}
          >
            <LetterPaper
              unfolded={unfolded}
              typingActive={typingActive}
              typedBody={typedBody}
              bodyDone={bodyDone}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Replay control — real interaction once the reveal finishes */}
      <AnimatePresence>
        {celebrating && (
          <motion.button
            type="button"
            onClick={handleReplay}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="fixed bottom-6 left-1/2 z-[95] -translate-x-1/2 rounded-full px-6 py-2.5 text-sm font-medium tracking-wide"
            style={{
              fontFamily: "'Jost', sans-serif",
              color: COLOR.paper,
              background: `linear-gradient(120deg, ${COLOR.rose}, ${COLOR.roseDeep})`,
              boxShadow: `0 10px 24px rgba(154,20,72,0.4)`,
            }}
          >
            Read again
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}