import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useScroll,
  useVelocity,
  useReducedMotion,
  AnimatePresence,
} from 'framer-motion'
import { Check, Loader2 } from 'lucide-react'

// Utility hook: detects fine pointer desktop devices so tilt/magnetic effects stay desktop-only
export function useIsDesktopPointer() {
  const [isDesktop, setIsDesktop] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)')
    const update = () => setIsDesktop(mq.matches)
    update()
    mq.addEventListener?.('change', update)
    return () => mq.removeEventListener?.('change', update)
  }, [])

  return isDesktop
}

// 1. Magnetic Button — "button leans, label leans more" (dual-layer parallax)
export function MagneticButton({
  children,
  className = '',
  strength = 0.2,
  labelStrength = 0.36,
  onClick,
  type = 'button',
  ...props
}) {
  const ref = useRef(null)
  const isDesktop = useIsDesktopPointer()
  const reduce = useReducedMotion()
  const bx = useMotionValue(0)
  const by = useMotionValue(0)
  const lx = useMotionValue(0)
  const ly = useMotionValue(0)
  const sbx = useSpring(bx, { stiffness: 300, damping: 20, mass: 0.35 })
  const sby = useSpring(by, { stiffness: 300, damping: 20, mass: 0.35 })
  const slx = useSpring(lx, { stiffness: 260, damping: 18, mass: 0.28 })
  const sly = useSpring(ly, { stiffness: 260, damping: 18, mass: 0.28 })

  const handleMove = (e) => {
    if (!isDesktop || reduce || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const relX = e.clientX - (rect.left + rect.width / 2)
    const relY = e.clientY - (rect.top + rect.height / 2)
    bx.set(relX * strength)
    by.set(relY * strength)
    lx.set(relX * labelStrength)
    ly.set(relY * labelStrength)
  }

  const handleLeave = () => {
    bx.set(0)
    by.set(0)
    lx.set(0)
    ly.set(0)
  }

  return (
    <motion.button
      ref={ref}
      type={type}
      style={isDesktop && !reduce ? { x: sbx, y: sby } : undefined}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      className={`relative overflow-visible ${className}`}
      {...props}
    >
      <motion.span
        style={isDesktop && !reduce ? { x: slx, y: sly } : undefined}
        className="inline-flex items-center justify-center gap-[inherit] w-full h-full pointer-events-none"
      >
        {children}
      </motion.span>
    </motion.button>
  )
}

// 2. Elastic Tab Pill Glide — "front edge first, back edge later"
export function ElasticTabGroup({
  tabs, // [{ id, label, icon? }]
  activeId,
  onChange,
  pillClassName = 'bg-[#0D9488] rounded-full',
  trackClassName = 'bg-[#F1F5F9] border border-[#E2E8F0] rounded-full p-1',
  activeTextClass = 'text-white',
  inactiveTextClass = 'text-[#475569] hover:text-[#0F172A]',
  tabClassName = 'px-4 py-1.5 text-xs sm:text-[13px] font-bold rounded-full',
}) {
  const trackRef = useRef(null)
  const btnRefs = useRef({})
  const prevLeftRef = useRef(0)
  const [rect, setRect] = useState({ left: 0, right: 0, ready: false })
  const [dir, setDir] = useState(1) // 1 = moving right, -1 = moving left

  useLayoutEffect(() => {
    const track = trackRef.current
    const activeBtn = btnRefs.current[activeId]
    if (!track || !activeBtn) return
    const nextLeft = activeBtn.offsetLeft
    const nextRight = track.offsetWidth - (activeBtn.offsetLeft + activeBtn.offsetWidth)
    setDir(nextLeft >= prevLeftRef.current ? 1 : -1)
    prevLeftRef.current = nextLeft
    setRect({ left: nextLeft, right: nextRight, ready: true })
  }, [activeId, tabs.length])

  // Front edge arrives swiftly; trailing edge lags slightly for genuine stretch-glide
  const fastSpring = { type: 'spring', stiffness: 480, damping: 32, mass: 0.6 }
  const slowSpring = { type: 'spring', stiffness: 250, damping: 28, mass: 0.9 }

  return (
    <div ref={trackRef} className={`relative inline-flex items-center ${trackClassName}`}>
      {rect.ready && (
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{ left: rect.left, right: rect.right }}
          transition={{
            left: dir === 1 ? slowSpring : fastSpring,
            right: dir === 1 ? fastSpring : slowSpring,
          }}
          className={`pointer-events-none absolute top-1 bottom-1 ${pillClassName}`}
        />
      )}
      {tabs.map((tab) => {
        const Icon = tab.icon
        const active = tab.id === activeId
        return (
          <button
            key={tab.id}
            ref={(el) => {
              btnRefs.current[tab.id] = el
            }}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`relative z-10 inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${tabClassName} ${
              active ? activeTextClass : inactiveTextClass
            }`}
          >
            {Icon && <Icon className="w-3.5 h-3.5" />}
            <span>{tab.label}</span>
          </button>
        )
      })}
    </div>
  )
}

// 3. Spotlight Cursor Border + Velocity Tilt card wrapper (desktop-only)
export function InteractiveTiltCard({
  children,
  className = '',
  spotlightColor = 'rgba(13, 148, 136, 0.16)',
  maxTilt = 4.5,
  enableTilt = true,
  ...props
}) {
  const ref = useRef(null)
  const isDesktop = useIsDesktopPointer()
  const reduce = useReducedMotion()
  const active = isDesktop && !reduce

  const mouseX = useMotionValue(0.5)
  const mouseY = useMotionValue(0.5)
  const spotX = useMotionValue(-200)
  const spotY = useMotionValue(-200)
  const [hovering, setHovering] = useState(false)

  const rotateX = useSpring(useTransform(mouseY, [0, 1], [maxTilt, -maxTilt]), {
    stiffness: 260,
    damping: 26,
    mass: 0.5,
  })
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-maxTilt, maxTilt]), {
    stiffness: 260,
    damping: 26,
    mass: 0.5,
  })

  const handleMove = (e) => {
    if (!active || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const px = e.clientX - rect.left
    const py = e.clientY - rect.top
    mouseX.set(px / rect.width)
    mouseY.set(py / rect.height)
    spotX.set(px)
    spotY.set(py)
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseEnter={() => active && setHovering(true)}
      onMouseLeave={() => {
        setHovering(false)
        mouseX.set(0.5)
        mouseY.set(0.5)
      }}
      style={
        active && enableTilt
          ? {
              rotateX,
              rotateY,
              transformPerspective: 900,
              transformStyle: 'preserve-3d',
            }
          : undefined
      }
      className={`relative ${className}`}
      {...props}
    >
      {active && hovering && (
        <SpotlightOverlay spotX={spotX} spotY={spotY} color={spotlightColor} />
      )}
      {children}
    </motion.div>
  )
}

function SpotlightOverlay({ spotX, spotY, color }) {
  const borderBg = useTransform(
    [spotX, spotY],
    ([x, y]) => `radial-gradient(240px circle at ${x}px ${y}px, ${color}, transparent 68%)`
  )
  const washBg = useTransform(
    [spotX, spotY],
    ([x, y]) => `radial-gradient(220px circle at ${x}px ${y}px, ${color}, transparent 75%)`
  )
  return (
    <>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] z-10 opacity-30"
        style={{ background: washBg }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-[inherit] z-20"
        style={{
          background: borderBg,
          WebkitMask:
            'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
          padding: '1.5px',
        }}
      />
    </>
  )
}

// 4. Velocity Tilt Draggable Pack — "faster drag, bigger swing"
export function VelocityDraggableTrack({ children, leftLabel = 'Shelf', rightLabel = 'Counter Desk' }) {
  const trackRef = useRef(null)
  const x = useMotionValue(0)
  const xVelocity = useVelocity(x)
  const rawSwing = useTransform(xVelocity, [-1400, 0, 1400], [22, 0, -22])
  const rotate = useSpring(rawSwing, { stiffness: 180, damping: 14, mass: 0.7 })

  return (
    <div
      ref={trackRef}
      className="relative rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 overflow-hidden select-none"
    >
      <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-ink-400 mb-2">
        <span>{leftLabel}</span>
        <span className="font-mono normal-case text-[#0D9488]">Drag pack left ↔ right (faster drag = bigger swing)</span>
        <span>{rightLabel}</span>
      </div>
      <div className="relative h-24 flex items-center">
        <div aria-hidden="true" className="absolute inset-x-2 top-1/2 -translate-y-1/2 h-px border-t border-dashed border-ink-300" />
        <motion.div
          drag="x"
          dragConstraints={trackRef}
          dragElastic={0.14}
          dragTransition={{ bounceStiffness: 260, bounceDamping: 18 }}
          style={{ x, rotate, transformOrigin: '50% 10%' }}
          whileTap={{ cursor: 'grabbing', scale: 1.04 }}
          className="relative z-10 cursor-grab w-24 shrink-0"
        >
          {children}
        </motion.div>
      </div>
    </div>
  )
}

// 5. Rolling Number Ticker (replays on viewport re-entry via once: false)
export function RollingNumber({ value, duration = 0.7, className = '', prefix = '', suffix = '' }) {
  const reduce = useReducedMotion()
  const [display, setDisplay] = useState(value)
  const prevRef = useRef(0)

  useEffect(() => {
    if (reduce) {
      setDisplay(value)
      prevRef.current = value
      return
    }
    const from = prevRef.current
    const to = value
    const startTime = performance.now()
    const totalMs = Math.max(250, duration * 1000)
    let rafId

    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / totalMs)
      const eased = 1 - Math.pow(1 - t, 3)
      const current = Math.round(from + (to - from) * eased)
      setDisplay(current)
      if (t < 1) rafId = requestAnimationFrame(tick)
      else prevRef.current = to
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [value, duration, reduce])

  return (
    <span className={`tnum ${className}`}>
      {prefix}
      {display}
      {suffix}
    </span>
  )
}

// 6. Toggle Squash — "stretches, then lands round"
export function ToggleSquash({ checked, onChange, label, id, size = 'md', ariaLabel }) {
  const isSm = size === 'sm'
  const travel = isSm ? 18 : 22
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel || label}
      onClick={() => onChange(!checked)}
      className="group inline-flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] rounded-full cursor-pointer"
    >
      <span
        className={`relative inline-flex shrink-0 items-center rounded-full border transition-colors duration-200 ${
          isSm ? 'h-5 w-9' : 'h-6 w-11'
        } ${
          checked
            ? 'bg-gradient-to-r from-[#0A5C61] to-[#0D9488] border-[#0A5C61]'
            : 'bg-ink-200 border-ink-300/80 group-hover:bg-ink-300/70'
        }`}
      >
        <motion.span
          key={String(checked)}
          initial={{ x: checked ? 3 : travel }}
          animate={{
            x: checked ? travel : 3,
            scaleX: [1, 1.62, 0.88, 1],
            scaleY: [1, 0.72, 1.1, 1],
          }}
          transition={{ type: 'spring', stiffness: 460, damping: 22 }}
          className="pointer-events-none block rounded-full bg-white shadow-md"
          style={{ width: isSm ? 14 : 18, height: isSm ? 14 : 18 }}
        />
      </span>
      {label && (
        <span className={`${isSm ? 'text-xs' : 'text-[13px]'} font-semibold text-[#0F172A] select-none`}>
          {label}
        </span>
      )}
    </button>
  )
}

// 7. Liquid Heart — "fills, sloshes, settles"
export function LiquidHeartButton({
  saved,
  onClick,
  compact = false,
  labelSave = 'Save to List',
  labelSaved = 'Saved',
  className = '',
}) {
  const [burstKey, setBurstKey] = useState(0)
  const clipId = useRef(`heart-clip-${Math.random().toString(36).slice(2, 9)}`).current

  const handleClick = (e) => {
    e.stopPropagation()
    if (!saved) setBurstKey((k) => k + 1)
    onClick?.(e)
  }

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.92 }}
      aria-pressed={saved}
      className={`relative inline-flex items-center justify-center gap-1.5 rounded-lg border font-semibold transition-all duration-200 overflow-visible ${
        compact ? 'px-2.5 py-1.5 text-[11.5px]' : 'px-3 py-2 text-xs'
      } ${
        saved
          ? 'bg-[#FDF2F8] border-[#F472B6] text-[#BE185D] hover:bg-[#FCE7F3] shadow-sm'
          : 'bg-white border-[#E5E7EB] text-[#334155] hover:border-[#DB2777]/50 hover:bg-[#FDF2F8]/50 hover:text-[#BE185D]'
      } ${className}`}
    >
      <span className="relative flex items-center justify-center w-4 h-4 shrink-0">
        <AnimatePresence>
          {burstKey > 0 && saved && (
            <motion.span
              key={`ring-${burstKey}`}
              initial={{ scale: 0.5, opacity: 0.85 }}
              animate={{ scale: 2.5, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="pointer-events-none absolute w-4 h-4 rounded-full border-2 border-[#EC4899]"
            />
          )}
        </AnimatePresence>

        <motion.svg
          viewBox="0 0 24 24"
          className="w-4 h-4 overflow-visible"
          animate={
            saved
              ? { scale: [1, 1.28, 0.94, 1], transition: { duration: 0.5, ease: 'easeOut' } }
              : { scale: 1 }
          }
        >
          <defs>
            <clipPath id={clipId}>
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </clipPath>
            <linearGradient id={`${clipId}-grad`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F43F5E" />
              <stop offset="100%" stopColor="#DB2777" />
            </linearGradient>
          </defs>

          {/* Liquid rises -> sloshes sideways + tilts -> settles flat */}
          <g clipPath={`url(#${clipId})`}>
            <motion.path
              d="M-16 24 Q -10 19 -4 24 T 8 24 T 20 24 T 32 24 T 44 24 V 48 H -16 Z"
              fill={`url(#${clipId}-grad)`}
              initial={false}
              animate={{
                y: saved ? -25 : 4,
                x: saved ? [0, -10, 8, -4, 0] : 0,
                rotate: saved ? [0, -9, 7, -3, 0] : 0,
              }}
              transition={{
                y: { type: 'spring', stiffness: 190, damping: 18 },
                x: { duration: 1.05, ease: 'easeInOut' },
                rotate: { duration: 1.05, ease: 'easeInOut' },
              }}
              style={{ transformOrigin: '12px 12px' }}
            />
          </g>

          <path
            d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
            fill="none"
            stroke={saved ? '#DB2777' : 'currentColor'}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
        </motion.svg>
      </span>
      <span className="whitespace-nowrap">{saved ? labelSaved : labelSave}</span>
    </motion.button>
  )
}

// 8. Button to Progress — "same button, three jobs" (Action -> Bold % Fill Bar -> Checkmark)
export function ProgressButton({
  state = 'idle', // 'idle' | 'loading' | 'success'
  progress = 0, // 0..100
  idleLabel,
  successLabel = 'Done',
  onClick,
  icon: IdleIcon,
  disabled = false,
  className = '',
}) {
  return (
    <motion.button
      type="button"
      disabled={disabled || state === 'loading'}
      onClick={onClick}
      whileTap={state === 'idle' ? { scale: 0.97 } : undefined}
      className={`relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl px-4 py-2.5 text-sm font-bold transition-colors disabled:cursor-not-allowed ${
        state === 'success'
          ? 'bg-[#16A34A] text-white'
          : state === 'loading'
            ? 'bg-[#1E293B] text-white'
            : 'bg-[#0D9488] text-white hover:bg-[#0A5C61]'
      } ${className}`}
    >
      {state === 'loading' && (
        <motion.span
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-[#F97316] to-[#F59E0B]"
          initial={{ width: '0%' }}
          animate={{ width: `${Math.max(4, progress)}%` }}
          transition={{ duration: 0.22, ease: 'easeOut' }}
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-2">
        <AnimatePresence mode="wait" initial={false}>
          {state === 'loading' && (
            <motion.span
              key="loading"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="inline-flex items-center gap-1.5 font-mono font-extrabold tracking-wide tnum"
            >
              <Loader2 className="w-3.5 h-3.5 animate-spin opacity-90" />
              <span>{Math.round(progress)}%</span>
            </motion.span>
          )}
          {state === 'success' && (
            <motion.span
              key="success"
              initial={{ opacity: 0, scale: 0.82 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="inline-flex items-center gap-1.5"
            >
              <Check className="w-4 h-4 stroke-[2.8]" />
              <span>{successLabel}</span>
            </motion.span>
          )}
          {state === 'idle' && (
            <motion.span
              key="idle"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="inline-flex items-center gap-2"
            >
              {IdleIcon && <IdleIcon className="w-4 h-4" />}
              <span>{idleLabel}</span>
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </motion.button>
  )
}

// 9. Hold to Confirm — "Let go early, it drains back"
export function HoldToConfirmButton({
  label = 'Hold to Reset',
  holdingLabel = 'Keep holding…',
  confirmedLabel = 'Confirmed',
  onConfirm,
  durationMs = 1000,
  icon: Icon,
  className = '',
  variant = 'danger',
}) {
  const [holding, setHolding] = useState(false)
  const [progress, setProgress] = useState(0)
  const [confirmed, setConfirmed] = useState(false)
  const rafRef = useRef(null)
  const progressRef = useRef(0)

  const stopAnim = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = null
  }

  const startHold = (e) => {
    if (confirmed) return
    e.preventDefault()
    stopAnim()
    setHolding(true)
    const startVal = progressRef.current
    const startTime = performance.now()
    const remainingMs = Math.max(120, ((100 - startVal) / 100) * durationMs)

    const tickUp = (now) => {
      const pct = Math.min(100, startVal + ((now - startTime) / remainingMs) * (100 - startVal))
      progressRef.current = pct
      setProgress(pct)
      if (pct >= 100) {
        setHolding(false)
        setConfirmed(true)
        onConfirm?.()
        setTimeout(() => {
          setConfirmed(false)
          progressRef.current = 0
          setProgress(0)
        }, 1800)
      } else {
        rafRef.current = requestAnimationFrame(tickUp)
      }
    }
    rafRef.current = requestAnimationFrame(tickUp)
  }

  // Smooth drain-back when user lets go early!
  const releaseHold = () => {
    if (confirmed) return
    setHolding(false)
    stopAnim()
    const startVal = progressRef.current
    if (startVal <= 0) return
    const startTime = performance.now()
    const drainMs = Math.max(180, (startVal / 100) * 460)

    const tickDown = (now) => {
      const pct = Math.max(0, startVal - ((now - startTime) / drainMs) * startVal)
      progressRef.current = pct
      setProgress(pct)
      if (pct > 0) rafRef.current = requestAnimationFrame(tickDown)
    }
    rafRef.current = requestAnimationFrame(tickDown)
  }

  useEffect(() => () => stopAnim(), [])

  const styleMap =
    variant === 'danger'
      ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100/70'
      : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100/70'
  const fillMap = variant === 'danger' ? 'bg-[#DC2626]' : 'bg-[#F59E0B]'

  return (
    <button
      type="button"
      onPointerDown={startHold}
      onPointerUp={releaseHold}
      onPointerLeave={releaseHold}
      onPointerCancel={releaseHold}
      className={`relative select-none touch-none inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${styleMap} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-0 left-0 ${confirmed ? 'bg-[#16A34A] w-full' : fillMap}`}
        style={!confirmed ? { width: `${progress}%`, opacity: progress > 0 ? 0.94 : 0 } : undefined}
      />
      <span
        className={`relative z-10 inline-flex items-center gap-1.5 transition-colors ${
          progress > 46 || confirmed ? 'text-white' : ''
        }`}
      >
        {confirmed ? (
          <>
            <Check className="w-3.5 h-3.5 stroke-[2.6]" />
            {confirmedLabel}
          </>
        ) : (
          <>
            {Icon && <Icon className="w-3.5 h-3.5" />}
            {holding ? holdingLabel : label}
          </>
        )}
      </span>
    </button>
  )
}

// 10. Staggered Scroll Reveal container (once: false for mobile scroll-replay)
export function ScrollReveal({ children, className = '', delay = 0, y = 16 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.15 }}
      transition={{ duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// 11. Parallax Scroll Section Wrapper (scroll-linked depth drift without overriding positioning)
export function ParallaxFloat({ children, className = '', offset = 26 }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset])
  const hasPosition = /\b(absolute|fixed|sticky)\b/.test(className)

  return (
    <div ref={ref} className={`${hasPosition ? '' : 'relative'} ${className}`}>
      <motion.div style={reduce ? undefined : { y }} className="h-full w-full">
        {children}
      </motion.div>
    </div>
  )
}
