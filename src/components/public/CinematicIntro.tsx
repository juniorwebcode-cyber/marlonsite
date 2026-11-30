import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { SiteSettings } from '../../types/realestate.ts';

interface CinematicIntroProps {
  active: boolean;
  settings: SiteSettings;
  onComplete: () => void;
}

const EASE_EXPO: [number, number, number, number] = [0.19, 1, 0.22, 1];

export function CinematicIntro({ active, settings, onComplete }: CinematicIntroProps) {
  const prefersReduced = useReducedMotion();
  const [phase, setPhase] = useState<'playing' | 'exiting' | 'done'>(
    active ? 'playing' : 'done',
  );
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    if (!active) {
      clearTimers();
      setPhase('done');
      return;
    }

    setPhase('playing');
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const exitDelay = prefersReduced ? 900 : 5200;
    const finishDelay = prefersReduced ? 1400 : 6000;

    const exitTimer = window.setTimeout(() => {
      setPhase('exiting');
    }, exitDelay);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
      document.body.style.overflow = prevOverflow;
      onCompleteRef.current();
    }, finishDelay);

    timersRef.current = [exitTimer, doneTimer];

    return () => {
      clearTimers();
      document.body.style.overflow = prevOverflow;
    };
  }, [active, prefersReduced, clearTimers]);

  const handleSkip = () => {
    clearTimers();
    setPhase('exiting');
    const t = window.setTimeout(() => {
      setPhase('done');
      document.body.style.overflow = '';
      onCompleteRef.current();
    }, 380);
    timersRef.current = [t];
  };

  if (phase === 'done') return null;

  const accent = settings.accentColor || '#C49B63';
  const siteTitle = settings.brokerName || 'Marlon Gomes Rodrigues';
  const titleWords = (() => {
    let offset = 0;
    return siteTitle.split(' ').map((word) => {
      const chars = Array.from(word).map((ch) => ({ ch, idx: offset++ }));
      offset += 1;
      return chars;
    });
  })();
  const cityShort = settings.city?.split('–')[0]?.trim() || 'Indaiatuba';
  const subtitle = `Corretor de Imóveis · ${cityShort}`;

  const briseX = [704, 718, 732, 746, 760, 774, 788, 802, 816, 830, 844, 858, 872];

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`Apresentação ${siteTitle}`}
      initial={{ opacity: 1, scale: 1 }}
      animate={
        phase === 'exiting'
          ? { opacity: 0, scale: prefersReduced ? 1 : 1.025 }
          : { opacity: 1, scale: 1 }
      }
      transition={{ duration: 0.78, ease: EASE_EXPO }}
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center overflow-hidden bg-[#0B0A09] text-white select-none"
    >
      {/* Ambient dusk lighting — completely open, zero borders, zero squares or circles */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2.2, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 78% 58% at 50% 44%, rgba(196, 155, 99, 0.14) 0%, rgba(112, 84, 48, 0.06) 44%, rgba(11, 10, 9, 0) 78%)',
        }}
      />

      {/* Subtle architectural film grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.16] editorial-grain"
      />

      {/* Free-floating composition — NO enclosing box, square, card, or circle */}
      <div className="relative z-10 w-full max-w-[1320px] px-4 sm:px-8 flex flex-col items-center justify-center">
        {/* Large Realistic Perspective Architectural Residence Drawing */}
        <svg
          viewBox="0 0 1200 470"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-[96vw] max-w-[1140px] h-auto overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="horizonFade" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F5EFE6" stopOpacity="0" />
              <stop offset="14%" stopColor="#F5EFE6" stopOpacity="0.6" />
              <stop offset="50%" stopColor="#F5EFE6" stopOpacity="0.95" />
              <stop offset="86%" stopColor="#F5EFE6" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#F5EFE6" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="goldStroke" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#E6C994" stopOpacity="0.25" />
              <stop offset="30%" stopColor="#E6C994" stopOpacity="0.95" />
              <stop offset="70%" stopColor={accent} stopOpacity="0.95" />
              <stop offset="100%" stopColor="#E6C994" stopOpacity="0.2" />
            </linearGradient>

            <linearGradient id="warmInteriorGlow" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F4C983" stopOpacity="0.5" />
              <stop offset="55%" stopColor="#C88B44" stopOpacity="0.33" />
              <stop offset="100%" stopColor="#6D451C" stopOpacity="0.12" />
            </linearGradient>

            <linearGradient id="upperGlow" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F7D8A0" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#B87E3D" stopOpacity="0.14" />
            </linearGradient>

            <linearGradient id="concreteSlabFill" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2B2722" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#141210" stopOpacity="0.88" />
            </linearGradient>

            <linearGradient id="poolReflection" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E9BE78" stopOpacity="0.28" />
              <stop offset="65%" stopColor="#9D7843" stopOpacity="0.09" />
              <stop offset="100%" stopColor="#0B0A09" stopOpacity="0" />
            </linearGradient>

            <filter id="softBlurGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="16" />
            </filter>
          </defs>

          {/* 1. Warm Architectural Dusk Illumination (Fades in realistically as lines resolve) */}
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: prefersReduced ? 0.1 : 2.05, duration: 1.75, ease: 'easeOut' }}
          >
            <ellipse
              cx="555"
              cy="265"
              rx="270"
              ry="110"
              fill="#C49B63"
              opacity="0.15"
              filter="url(#softBlurGlow)"
            />
            <polygon
              points="360,152 622,120 692,131 692,235 622,226 360,240"
              fill="url(#upperGlow)"
            />
            <polygon
              points="360,248 622,234 888,248 888,335 360,335"
              fill="url(#warmInteriorGlow)"
            />
            <polygon
              points="205,152 620,94 1005,142 1005,160 620,115 205,170"
              fill="url(#concreteSlabFill)"
            />
            <polygon
              points="265,244 622,226 958,246 958,257 622,237 265,254"
              fill="url(#concreteSlabFill)"
            />
            <polygon
              points="350,368 890,368 860,448 375,448"
              fill="url(#poolReflection)"
            />
          </motion.g>

          {/* 2. Horizon Datum & Vanishing Sightlines */}
          <motion.path
            d="M 30 335 L 1170 335"
            stroke="url(#horizonFade)"
            strokeWidth="1.25"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: prefersReduced ? 0.4 : 1.3, delay: 0.12, ease: EASE_EXPO }}
          />
          <motion.path
            d="M 105 352 L 1085 352"
            stroke="url(#horizonFade)"
            strokeWidth="0.7"
            opacity="0.55"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: prefersReduced ? 0.4 : 1.4, delay: 0.35, ease: EASE_EXPO }}
          />

          {/* 3. Perspective Drafting Construction Sightlines */}
          <motion.g
            stroke="#C49B63"
            strokeWidth="0.55"
            strokeDasharray="4 6"
            initial={{ opacity: 0 }}
            animate={prefersReduced ? { opacity: 0 } : { opacity: [0, 0.34, 0.1] }}
            transition={{ duration: 3.5, times: [0, 0.4, 1], ease: 'easeOut' }}
          >
            <line x1="115" y1="164" x2="620" y2="94" />
            <line x1="620" y1="94" x2="1115" y2="156" />
            <line x1="620" y1="62" x2="620" y2="375" />
            <line x1="170" y1="262" x2="622" y2="226" />
          </motion.g>

          {/* 4. Primary Cantilevered Roof Slab */}
          <motion.path
            d="M 205 152 L 620 94 L 1005 142"
            stroke="url(#goldStroke)"
            strokeWidth="2.15"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: prefersReduced ? 0.4 : 1.55, delay: 0.4, ease: EASE_EXPO }}
          />
          <motion.path
            d="M 205 152 L 205 170 L 620 115 L 1005 160 L 1005 142"
            stroke="#F4EFE6"
            strokeOpacity="0.84"
            strokeWidth="1.25"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: prefersReduced ? 0.4 : 1.65, delay: 0.6, ease: EASE_EXPO }}
          />
          <motion.path
            d="M 248 164 L 620 120 L 964 156"
            stroke="#C49B63"
            strokeOpacity="0.45"
            strokeWidth="0.85"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: prefersReduced ? 0.4 : 1.3, delay: 0.85, ease: EASE_EXPO }}
          />

          {/* 5. Intermediate Floating Concrete Mezzanine Slab */}
          <motion.path
            d="M 265 244 L 622 226 L 958 246 L 958 257 L 622 237 L 265 254 Z"
            stroke="#F4EFE6"
            strokeOpacity="0.86"
            strokeWidth="1.2"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: prefersReduced ? 0.4 : 1.45, delay: 0.95, ease: EASE_EXPO }}
          />

          {/* 6. Structural Stone Piers, Panoramic Glass Mullions & Depth */}
          <motion.g strokeLinecap="round">
            <motion.path
              d="M 295 160 L 295 335 M 342 154 L 342 335 M 295 186 L 342 182 M 295 215 L 342 211"
              stroke="#E8E1D5"
              strokeOpacity="0.72"
              strokeWidth="1.2"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: prefersReduced ? 0.4 : 1.4, delay: 1.1, ease: EASE_EXPO }}
            />

            <motion.path
              d="M 360 152 L 360 335 M 445 140 L 445 335 M 532 128 L 532 335 M 622 117 L 622 335 M 692 127 L 692 335 M 888 150 L 888 335"
              stroke="#F7F3EB"
              strokeOpacity="0.78"
              strokeWidth="1.05"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: prefersReduced ? 0.4 : 1.5, delay: 1.3, ease: EASE_EXPO }}
            />

            <motion.path
              d="M 402 246 L 402 335 M 488 241 L 488 335 M 576 237 L 576 335 M 748 244 L 748 335 M 818 247 L 818 335"
              stroke="#C49B63"
              strokeOpacity="0.62"
              strokeWidth="0.85"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: prefersReduced ? 0.4 : 1.1, delay: 1.6, ease: EASE_EXPO }}
            />

            <motion.path
              d="M 888 248 L 1032 256 L 1032 335 M 930 250 L 930 335 M 975 253 L 975 335"
              stroke="#E8E1D5"
              strokeOpacity="0.68"
              strokeWidth="1.05"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: prefersReduced ? 0.4 : 1.2, delay: 1.5, ease: EASE_EXPO }}
            />
          </motion.g>

          {/* 7. Upper Timber Brise-Soleil Slats */}
          <g>
            {briseX.map((xPos, i) => {
              const topY = 128 + (xPos - 700) * 0.11;
              const bottomY = 231 + (xPos - 700) * 0.065;
              return (
                <motion.line
                  key={xPos}
                  x1={xPos}
                  y1={topY}
                  x2={xPos}
                  y2={bottomY}
                  stroke="#D8B47D"
                  strokeOpacity="0.74"
                  strokeWidth="1.05"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{
                    duration: prefersReduced ? 0.3 : 0.65,
                    delay: prefersReduced ? 0.2 : 1.65 + i * 0.052,
                    ease: EASE_EXPO,
                  }}
                />
              );
            })}
          </g>

          {/* 8. Interior Sculptural Staircase & Linear Pendants */}
          <motion.g
            stroke="#F3D9A6"
            strokeOpacity="0.56"
            strokeWidth="0.8"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.2, delay: prefersReduced ? 0.2 : 2.1, ease: EASE_EXPO }}
          >
            <path d="M 468 335 L 492 318 L 516 318 M 498 318 L 522 301 L 546 301 M 528 301 L 552 284 L 576 284 M 558 284 L 582 267 L 606 267" />
            <line x1="654" y1="126" x2="654" y2="206" />
            <line x1="636" y1="206" x2="672" y2="206" strokeWidth="1.5" />
            <line x1="782" y1="246" x2="782" y2="278" />
            <line x1="766" y1="278" x2="798" y2="278" strokeWidth="1.3" />
          </motion.g>

          {/* 9. Cantilevered Plinth, Steps & Infinity Pool Reflections */}
          <motion.path
            d="M 150 322 L 295 322 M 472 335 L 456 352 L 664 352 L 678 335 M 446 352 L 430 368 L 892 368"
            stroke="#EAE3D6"
            strokeOpacity="0.65"
            strokeWidth="1.05"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: prefersReduced ? 0.4 : 1.3, delay: 1.8, ease: EASE_EXPO }}
          />

          <motion.g
            stroke="url(#horizonFade)"
            strokeWidth="0.7"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.5, 0.34] }}
            transition={{ duration: 2.2, delay: prefersReduced ? 0.2 : 2.3 }}
          >
            <line x1="355" y1="386" x2="695" y2="386" />
            <line x1="485" y1="402" x2="875" y2="402" />
            <line x1="395" y1="418" x2="740" y2="418" />
          </motion.g>

          {/* 10. Organic Architectural Foliage Silhouettes */}
          <motion.g
            stroke="#D6CEBF"
            strokeOpacity="0.58"
            strokeWidth="1"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: prefersReduced ? 0.4 : 1.5, delay: 1.95, ease: EASE_EXPO }}
          >
            <path d="M 218 335 Q 214 295 202 268 M 222 335 Q 230 296 244 274 M 202 268 Q 178 256 174 238 Q 186 218 214 222 Q 236 206 258 228 Q 268 248 244 268" />
            <path d="M 1054 335 L 1054 205 M 1054 218 Q 1038 242 1044 278 M 1054 218 Q 1070 242 1064 278" />
            <path d="M 1084 335 L 1084 236 M 1084 246 Q 1072 268 1076 296 M 1084 246 Q 1096 268 1092 296" />
          </motion.g>
        </svg>

        {/* Large Free-Floating Brand Title Written Character-by-Character — ZERO Square or Circle */}
        <div className="mt-1 sm:mt-3 text-center space-y-3.5 max-w-6xl mx-auto">
          <p
            className="font-display font-medium text-[clamp(2.4rem,5.8vw,5.1rem)] leading-[1.04] tracking-[-0.015em] text-[#FBF8F1] [text-wrap:balance]"
          >
            {prefersReduced
              ? siteTitle
              : titleWords.map((wordChars, wordIdx) => (
                  <span
                    key={`word-${wordIdx}`}
                    className="inline-block whitespace-nowrap mr-[0.26em] last:mr-0"
                  >
                    {wordChars.map(({ ch, idx }) => (
                      <motion.span
                        key={`${ch}-${idx}`}
                        initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
                        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                        transition={{
                          duration: 0.45,
                          delay: 2.85 + idx * 0.058,
                          ease: EASE_EXPO,
                        }}
                        className="inline-block"
                      >
                        {ch}
                      </motion.span>
                    ))}
                  </span>
                ))}
          </p>

          {/* Self-contained Sweeping Calligraphic Golden Underline */}
          <svg
            viewBox="0 0 440 12"
            className="w-60 sm:w-96 h-3 mx-auto overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="introUnderlineGold" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#E6C994" stopOpacity="0" />
                <stop offset="25%" stopColor="#E6C994" stopOpacity="0.95" />
                <stop offset="75%" stopColor={accent} stopOpacity="0.95" />
                <stop offset="100%" stopColor="#E6C994" stopOpacity="0" />
              </linearGradient>
            </defs>
            <motion.path
              d="M 8 6 Q 220 1 432 6"
              stroke="url(#introUnderlineGold)"
              strokeWidth="1.25"
              fill="none"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                duration: prefersReduced ? 0.3 : 1.15,
                delay: prefersReduced ? 0.2 : 3.5,
                ease: EASE_EXPO,
              }}
            />
          </svg>

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.85,
              delay: prefersReduced ? 0.25 : 4.1,
              ease: EASE_EXPO,
            }}
            className="font-sans text-xs sm:text-sm uppercase tracking-[0.34em] text-[#D8B47D]"
          >
            {subtitle}
          </motion.p>
        </div>
      </div>

      {/* Unboxed, Accessible Skip Control */}
      <motion.button
        type="button"
        onClick={handleSkip}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.72 }}
        whileHover={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.4 }}
        className="fixed bottom-6 right-6 z-20 min-h-[44px] px-4 py-2 text-[11px] font-mono uppercase tracking-[0.2em] text-stone-300 hover:text-white transition-colors"
        aria-label="Pular introdução"
      >
        Pular intro
      </motion.button>
    </motion.div>
  );
}
