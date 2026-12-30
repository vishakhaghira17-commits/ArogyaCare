import React, { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion, AnimatePresence } from 'framer-motion'
import { ClipboardPlus, Check, RotateCcw, Layers, ShieldAlert } from 'lucide-react'
import { STATUS_META, formatINR } from '../data/medicines'
import { MedicinePackSvg } from './MedicinePackSvg'
import { useLanguage } from '../context/LanguageContext'
import { useIsDesktopPointer } from './MotionPrimitives'

function getScheduleBadge(schedule, t) {
  if (schedule === 'Sch H1') {
    return { label: t('schH1'), cls: 'bg-[#6B1D45] text-white border-[#6B1D45]' }
  }
  if (schedule === 'Sch H') {
    return { label: t('rxSchH'), cls: 'bg-[#FEE2E2] text-[#B91C1C] border-[#FCA5A5]' }
  }
  return { label: t('otcWellness'), cls: 'bg-[#DCFCE7] text-[#15803D] border-[#86EFAC]' }
}

/**
 * 3D Two-Sided Flipping <MedicineCard />
 * - Desktop: smooth 180° flip on hover (+ keyboard focus/Enter)
 * - Mobile/Touch: 3D scroll-peek tilt (rotateY -10° -> +10°) via useScroll/useTransform (once: false)
 *   + full 180° flip on tap/click! Zero bleed-through via backface-visibility & translateZ(1px).
 * - Strictly UP FSDA informational copy on BOTH faces (Zero Cart/Checkout/Order/Offer text).
 */
export function MedicineCard({
  medicine,
  mode = 'retail',
  saved = false,
  onToggleSave,
  onCheckAvailability,
  index = 0,
}) {
  const { t, lang } = useLanguage()
  const reduce = useReducedMotion()
  const isDesktop = useIsDesktopPointer()
  const hostRef = useRef(null)
  const inView = useInView(hostRef, { once: false, amount: 0.4 })
  const [flipped, setFlipped] = useState(false)
  const [showCornerHint, setShowCornerHint] = useState(false)
  const [rippleKey, setRippleKey] = useState(0)

  const status = STATUS_META[medicine.status] || STATUS_META.in_stock
  const sch = getScheduleBadge(medicine.schedule, t)
  const isHospital = mode === 'hospital'
  const pctBelowMrp =
    medicine.mrp > 0 ? Math.max(0, Math.round(((medicine.mrp - medicine.ptc) / medicine.mrp) * 100)) : 0
  const rupeeDiff = Math.max(0, medicine.mrp - medicine.ptc)

  // On mobile/touch: take 2 smooth FLIPS (Front -> Back -> Front) as soon as you scroll onto the card,
  // then pop up the Coral corner badge "Click to view details ↗"!
  useEffect(() => {
    if (isDesktop || reduce) return
    if (!inView) {
      setFlipped(false)
      setShowCornerHint(false)
      return
    }
    const startDelay = 120 + (index % 4) * 80
    const flip1Timer = window.setTimeout(() => setFlipped(true), startDelay)
    const flip2Timer = window.setTimeout(() => setFlipped(false), startDelay + 680)
    const hintTimer = window.setTimeout(() => setShowCornerHint(true), startDelay + 1280)
    return () => {
      window.clearTimeout(flip1Timer)
      window.clearTimeout(flip2Timer)
      window.clearTimeout(hintTimer)
    }
  }, [inView, isDesktop, reduce, index])

  const handleSave = (e) => {
    e.stopPropagation()
    if (!saved) setRippleKey((k) => k + 1)
    onToggleSave?.(medicine)
  }

  const handleInspect = (e) => {
    e.stopPropagation()
    onCheckAvailability?.(medicine)
  }

  return (
    <motion.div
      ref={hostRef}
      initial={{ opacity: 0.35, y: 18, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: false, amount: 'some' }}
      transition={{ duration: 0.38, delay: Math.min(index * 0.04, 0.2), ease: [0.22, 1, 0.36, 1] }}
      className="relative h-[316px] sm:h-[346px] w-full flip-perspective flip-hover-host select-none"
      tabIndex={0}
      role="article"
      aria-label={`${medicine.brand} — ${status.label}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          setFlipped((f) => !f)
        }
      }}
      onClick={() => setFlipped((f) => !f)}
    >
      {/* Mobile corner popup badge appearing right after the 2nd flip finishes */}
      <AnimatePresence>
        {!isDesktop && showCornerHint && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.7, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.75, y: -6 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            onClick={handleInspect}
            className="md:hidden absolute -top-2.5 -right-1.5 z-40 px-2 py-0.5 rounded-full bg-[#F97316] text-white text-[8.5px] font-extrabold shadow-lg border border-white whitespace-nowrap"
          >
            {lang === 'hi' ? 'विवरण हेतु क्लिक करें ↗' : 'Click to view details ↗'}
          </motion.button>
        )}
      </AnimatePresence>

      <div className="w-full h-full">
        <div className={`flip-inner ${flipped ? 'is-flipped' : ''}`}>
          {/* FRONT FACE — Visual-First */}
          <div className="flip-face rounded-xl sm:rounded-2xl bg-white border border-[#E2E8F0] shadow-card flex flex-col justify-between p-2 sm:p-3 overflow-hidden cursor-pointer compliance-sheen">
            {/* Top badges row */}
            <div className="flex items-center justify-between gap-1 z-10">
              <span className={`inline-flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-0.5 rounded-full text-[8px] sm:text-[9.5px] font-bold border ${sch.cls}`}>
                {medicine.schedule !== 'OTC' && <ShieldAlert className="w-2 h-2 sm:w-2.5 sm:h-2.5 shrink-0" />}
                <span className="truncate max-w-[66px] sm:max-w-none">{sch.label}</span>
              </span>
              <span className={`inline-flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-0.5 rounded-full text-[8.5px] sm:text-[10px] font-bold border ${status.pill}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                {status.short}
              </span>
            </div>

            {/* Glossy 3D-shaded Packaging Visual */}
            <div className="relative my-1.5 sm:my-2 flex-1 flex items-center justify-center rounded-lg sm:rounded-xl overflow-hidden bg-gradient-to-br from-[#F8FAFC] to-[#EEF2F6]">
              <MedicinePackSvg medicine={medicine} className="w-full h-full" />
            </div>

            {/* Brand Name + Hint Pill */}
            <div className="space-y-1.5 sm:space-y-2 text-center">
              <h3 className="font-display text-xs sm:text-[15px] font-extrabold text-[#0F172A] leading-snug line-clamp-2 min-h-[2rem] sm:min-h-[2.4rem] flex items-center justify-center">
                {medicine.brand}
              </h3>
              <div className="inline-flex items-center gap-1 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full bg-[#DCF7F1] border border-[#99F6E4] text-[#066A63] text-[9px] sm:text-[10.5px] font-bold">
                <RotateCcw className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                <span className="hidden md:inline">{t('hoverForDetails')}</span>
                <span className="md:hidden">{t('clickForDetails')}</span>
              </div>
            </div>
          </div>

          {/* BACK FACE — Complete Informational Disclosure */}
          <div className={`flip-face flip-face-back rounded-xl sm:rounded-2xl bg-white border-2 shadow-cardHover flex flex-col gap-1.5 p-2.5 sm:p-3.5 overflow-hidden ${
            isHospital ? 'border-[#2563EB]' : 'border-[#0D9488]'
          }`}>
            <div className="space-y-1 sm:space-y-1.5 min-w-0">
              <div className="flex items-start justify-between gap-1.5">
                <h3 className="font-display text-[11.5px] sm:text-[14px] font-extrabold text-[#0F172A] leading-tight line-clamp-1 sm:line-clamp-2">
                  {medicine.brand}
                </h3>
                <span className={`px-1.5 py-0.5 rounded-full text-[8px] sm:text-[9px] font-bold border shrink-0 ${status.pill}`}>
                  {status.short}
                </span>
              </div>

              <div className="rounded-md sm:rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] px-1.5 sm:px-2 py-1 text-[9px] sm:text-[10.5px] text-[#1E3A8A] leading-snug line-clamp-2">
                <span className="font-bold">Salt:</span> {medicine.genericSalt}
              </div>

              <div className="text-[9px] sm:text-[10.5px] text-[#475569] space-y-0.5 leading-tight">
                <div className="truncate"><strong className="text-[#0F172A]">Mfr:</strong> {medicine.manufacturer}</div>
                <div className="truncate"><strong className="text-[#0F172A]">Pack:</strong> {medicine.packSize}</div>
                <div className="font-mono text-[8.5px] sm:text-[10px] text-ink-500 truncate">
                  Batch: {medicine.batchNo} • Exp {medicine.expiry}
                </div>
              </div>
            </div>

            {/* Pricing Transparency Block */}
            <div className="mt-auto space-y-1 sm:space-y-1.5 pt-1.5 sm:pt-2 border-t border-ink-100 shrink-0">
              <div className="flex items-baseline flex-wrap gap-x-1.5 sm:gap-x-2 gap-y-0.5 font-mono tnum">
                <span className="text-[13px] sm:text-[16px] font-extrabold text-[#0F172A]">
                  {formatINR(isHospital ? medicine.ptc : medicine.mrp)}
                </span>
                {isHospital && (
                  <span className="text-[9px] sm:text-[10.5px] text-ink-400 line-through">
                    {formatINR(medicine.mrp)}
                  </span>
                )}
                {pctBelowMrp > 0 && (
                  <span className="text-[8.5px] sm:text-[10px] font-bold text-[#DB2777] bg-[#FDF2F8] px-1 sm:px-1.5 py-0.5 rounded">
                    ₹{rupeeDiff.toFixed(0)} / {pctBelowMrp}% {t('belowMrp')}
                  </span>
                )}
              </div>

              {isHospital && (
                <div className="grid grid-cols-2 gap-1 text-[8.5px] sm:text-[9.5px] font-mono bg-[#EFF6FF] rounded-md sm:rounded-lg px-1.5 sm:px-2 py-0.5 sm:py-1 text-[#1D4ED8] tnum">
                  <div className="truncate">PTR: <strong>{formatINR(medicine.ptr)}</strong></div>
                  <div className="text-right truncate">PTC: <strong>{formatINR(medicine.ptc)}</strong></div>
                </div>
              )}

              {/* Actions — STRICTLY Informational */}
              <div className="grid grid-cols-1 gap-1 sm:gap-1.5 pt-0.5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={handleSave}
                  className={`relative overflow-hidden w-full py-1 sm:py-1.5 px-1.5 sm:px-2.5 rounded-md sm:rounded-lg text-[9.5px] sm:text-[11px] font-bold inline-flex items-center justify-center gap-1 sm:gap-1.5 border transition-colors ${
                    saved
                      ? 'bg-[#FDF2F8] border-[#F472B6] text-[#BE185D]'
                      : 'bg-[#0D9488] border-[#0D9488] text-white hover:bg-[#066A63]'
                  }`}
                >
                  <AnimatePresence>
                    {rippleKey > 0 && saved && (
                      <motion.span
                        key={rippleKey}
                        initial={{ scale: 0.3, opacity: 0.8 }}
                        animate={{ scale: 2.5, opacity: 0 }}
                        exit={{ opacity: 0 }}
                        className="pointer-events-none absolute w-8 h-8 rounded-full bg-[#DB2777]/40"
                      />
                    )}
                  </AnimatePresence>
                  {saved ? <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" /> : <ClipboardPlus className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />}
                  <span className="truncate">{saved ? t('savedInVisitList') : t('saveToVisitList')}</span>
                </motion.button>

                <button
                  type="button"
                  onClick={handleInspect}
                  className="w-full py-1 sm:py-1.5 px-1.5 sm:px-2.5 rounded-md sm:rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#2563EB] text-[#1D4ED8] text-[9.5px] sm:text-[11px] font-bold inline-flex items-center justify-center gap-1 transition-colors"
                >
                  <Layers className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                  <span className="truncate">{t('fullInfoSaltMatch')}</span>
                </button>
              </div>

              <div className="md:hidden text-center text-[8.5px] leading-none pt-0.5 font-semibold text-ink-400">
                {t('tapToFlipBack')}
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
