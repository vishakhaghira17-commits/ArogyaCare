import React, { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  Search,
  ShieldCheck,
  Building2,
  Clock,
  Layers,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react'
import { DoodleWallpaper } from './DoodleWallpaper'
import { MagneticButton } from './MotionPrimitives'
import { STATUS_META, formatINR } from '../data/medicines'
import { useLanguage } from '../context/LanguageContext'

const QUICK_PILLS = ['Pan-D', 'Metformin', 'Atorvastatin', 'Azithromycin', 'Dolo-650']

export function SplitCommandHero({ store, medicines, mode, setMode, onSelectMedicine }) {
  const { t } = useLanguage()
  const [slideIdx, setSlideIdx] = useState(0)
  const [direction, setDirection] = useState(1)
  const [paused, setPaused] = useState(false)
  const [checkerQuery, setCheckerQuery] = useState('Pan-D')
  const [checkerLoading, setCheckerLoading] = useState(false)

  const slides = [
    {
      id: 'weekly',
      badge: t('heroSlide1Badge'),
      icon: ShieldCheck,
      title: t('heroSlide1Title'),
      sub: t('heroSlide1Sub'),
      cta: t('heroSlide1Cta'),
      action: () => document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' }),
    },
    {
      id: 'salt',
      badge: t('heroSlide2Badge'),
      icon: Layers,
      title: t('heroSlide2Title'),
      sub: t('heroSlide2Sub'),
      cta: t('heroSlide2Cta'),
      action: () => document.getElementById('salt-comparator')?.scrollIntoView({ behavior: 'smooth' }),
    },
    {
      id: 'ptr',
      badge: t('heroSlide3Badge'),
      icon: Building2,
      title: t('heroSlide3Title'),
      sub: t('heroSlide3Sub'),
      cta: t('heroSlide3Cta'),
      action: () => {
        setMode('hospital')
        document.getElementById('bill-decoder')?.scrollIntoView({ behavior: 'smooth' })
      },
    },
  ]

  const goTo = (next, dir) => {
    setDirection(dir)
    setSlideIdx((next + slides.length) % slides.length)
  }

  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => goTo(slideIdx + 1, 1), 6000)
    return () => clearInterval(timer)
  }, [paused, slideIdx])

  // True 260ms Skeleton Handoff whenever query changes (debounced 120ms)
  useEffect(() => {
    setCheckerLoading(true)
    const tmr = setTimeout(() => setCheckerLoading(false), 320)
    return () => clearTimeout(tmr)
  }, [checkerQuery])

  const match = useMemo(() => {
    const q = checkerQuery.trim().toLowerCase()
    if (!q) return medicines[0]
    return (
      medicines.find(
        (m) =>
          m.brand.toLowerCase().includes(q) ||
          m.genericSalt.toLowerCase().includes(q) ||
          m.manufacturer.toLowerCase().includes(q)
      ) || null
    )
  }, [checkerQuery, medicines])

  const saltMatchCount = useMemo(() => {
    if (!match) return 0
    return medicines.filter((m) => m.id !== match.id && m.saltGroup === match.saltGroup).length
  }, [match, medicines])

  const active = slides[slideIdx]
  const Icon = active.icon
  const st = match ? STATUS_META[match.status] : null

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative isolate overflow-x-clip hero-navy-teal text-white py-4 sm:py-9 lg:py-11 border-b border-white/10"
      aria-label="Split Command Hero"
    >
      <DoodleWallpaper color="#FFFFFF" opacity={0.11} parallax={22} />

      <div className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8 items-center">
          {/* LEFT: Directional Slide Carousel w/ Touch Swipe */}
          <motion.div
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragEnd={(_, info) => {
              if (info.offset.x < -45) goTo(slideIdx + 1, 1)
              else if (info.offset.x > 45) goTo(slideIdx - 1, -1)
            }}
            style={{ touchAction: 'pan-y' }}
            className="lg:col-span-7 space-y-5 relative"
          >
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={active.id}
                custom={direction}
                initial={{ opacity: 0, x: direction * 44 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -44 }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-4"
              >
                <motion.span
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0 }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 border border-white/25 text-[11px] font-bold text-[#CCFBF1] verified-sweep"
                >
                  <Icon className="w-3.5 h-3.5 text-[#FDBA74]" />
                  {active.badge}
                </motion.span>

                <motion.h1
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 }}
                  className="font-display text-[21px] sm:text-4xl lg:text-[42px] font-extrabold leading-[1.15] sm:leading-[1.1] tracking-[-0.025em] text-white max-w-2xl"
                >
                  {active.title}
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 }}
                  className="text-xs sm:text-[15px] text-teal-100/90 leading-relaxed max-w-xl"
                >
                  {active.sub}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.18 }}
                  className="flex flex-wrap items-center gap-3 pt-1"
                >
                  <MagneticButton
                    onClick={active.action}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#F97316] hover:bg-[#EA580C] text-white text-xs sm:text-sm font-bold shadow-glowCoral transition-colors"
                  >
                    <span>{active.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </MagneticButton>
                  <span className="inline-flex items-center gap-1.5 text-[11.5px] text-teal-100/85">
                    <CheckCircle2 className="w-4 h-4 text-[#4ADE80]" />
                    {t('heroWalkInOnly')}
                  </span>
                </motion.div>
              </motion.div>
            </AnimatePresence>

            {/* Controls with gliding orange pill + sweep */}
            <div className="flex items-center gap-3 pt-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => goTo(slideIdx - 1, -1)}
                aria-label="Previous slide"
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#0A2535] flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </motion.button>
              <div className="flex items-center gap-1.5">
                {slides.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => goTo(i, i >= slideIdx ? 1 : -1)}
                    aria-label={`Slide ${i + 1}`}
                    className="relative h-1.5 rounded-full bg-white/25 overflow-hidden"
                    style={{ width: i === slideIdx ? 34 : 10 }}
                  >
                    {i === slideIdx && (
                      <motion.span
                        layoutId="heroSlidePill"
                        className="absolute inset-0 bg-[#F97316]/60 rounded-full overflow-hidden"
                      >
                        <motion.span
                          key={`${slideIdx}-${paused}`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: paused ? 0.35 : 1 }}
                          transition={{ duration: paused ? 0.2 : 6, ease: 'linear' }}
                          style={{ transformOrigin: '0% 50%' }}
                          className="block h-full w-full bg-[#F97316]"
                        />
                      </motion.span>
                    )}
                  </button>
                ))}
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => goTo(slideIdx + 1, 1)}
                aria-label="Next slide"
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white text-white hover:text-[#0A2535] flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </motion.button>
            </div>
          </motion.div>

          {/* RIGHT: Live Quick Stock Checker w/ True Skeleton Handoff (Zero Height Jump!) */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 'some' }}
            className="lg:col-span-5"
          >
            <div className="rounded-2xl sm:rounded-3xl bg-white text-[#0F172A] shadow-2xl border border-white/40 p-3.5 sm:p-5 space-y-2.5 sm:space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-sm sm:text-lg font-extrabold text-[#0F172A]">
                    {t('quickStockTitle')}
                  </h2>
                  <p className="text-[10.5px] sm:text-[11.5px] text-[#475569]">{t('quickStockSub')}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] text-[10px] font-bold">
                  <span className="relative flex h-2 w-2">
                    <motion.span
                      animate={{ scale: [1, 2.2], opacity: [0.65, 0] }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                      className="absolute inset-0 rounded-full bg-[#16A34A]"
                    />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#16A34A]" />
                  </span>
                  LIVE
                </span>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-[#0D9488] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={checkerQuery}
                  onChange={(e) => setCheckerQuery(e.target.value)}
                  placeholder={t('quickStockPlaceholder')}
                  className="w-full pl-10 pr-4 py-2.5 rounded-full border-2 border-[#E2E8F0] focus:border-[#0D9488] bg-[#F8FAFC] focus:bg-white text-xs sm:text-sm focus:outline-none transition-colors"
                />
              </div>

              {/* Scrollable Quick Pills with shared gliding teal background */}
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {QUICK_PILLS.map((pill) => {
                  const activePill = checkerQuery.toLowerCase() === pill.toLowerCase()
                  return (
                    <motion.button
                      key={pill}
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setCheckerQuery(pill)}
                      className={`relative px-2.5 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap shrink-0 transition-colors ${
                        activePill ? 'text-white border-[#0D9488]' : 'bg-[#F1F5F9] border-[#E2E8F0] text-[#334155]'
                      }`}
                    >
                      {activePill && (
                        <motion.span
                          layoutId="quickCheckerActivePill"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          className="absolute inset-0 rounded-full bg-[#0D9488]"
                        />
                      )}
                      <span className="relative z-10">{pill}</span>
                    </motion.button>
                  )
                })}
              </div>

              {/* Locked min-h-[108px] container for ZERO height jump */}
              <div className="min-h-[108px] relative">
                <AnimatePresence mode="wait">
                  {checkerLoading ? (
                    <motion.div
                      key="checker-skel"
                      initial={{ opacity: 0.6 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.16 }}
                      className="relative overflow-hidden min-h-[108px] rounded-2xl bg-[#F5F8F8] border border-[#E2E8F0] p-3.5 space-y-2.5"
                    >
                      <motion.div
                        aria-hidden="true"
                        initial={{ x: '-100%' }}
                        animate={{ x: '100%' }}
                        transition={{ duration: 0.52, ease: 'easeInOut' }}
                        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/80 to-transparent"
                      />
                      <div className="flex justify-between">
                        <div className="h-4 w-36 rounded bg-ink-200/80" />
                        <div className="h-4 w-16 rounded-full bg-ink-200/80" />
                      </div>
                      <div className="h-3 w-48 rounded bg-ink-200/70" />
                      <div className="pt-2 border-t border-ink-200/60 flex justify-between">
                        <div className="h-4 w-28 rounded bg-ink-200/80" />
                        <div className="h-4 w-20 rounded bg-ink-200/70" />
                      </div>
                    </motion.div>
                  ) : match ? (
                    <motion.div
                      key={match.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.28 }}
                      className="min-h-[108px] rounded-2xl bg-[#F5F8F8] border border-[#99F6E4] ring-1 ring-[#0D9488]/20 p-3.5 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-display font-extrabold text-[15px] text-[#0F172A] truncate">
                            {match.brand}
                          </div>
                          <div className="text-[11px] text-[#475569] truncate">
                            {match.genericSalt}
                          </div>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${st.pill}`}>
                          {st.short}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-ink-200/70">
                        <div className="font-mono text-xs tnum">
                          <span className="font-extrabold text-[#0F172A] text-sm">{formatINR(match.ptc)}</span>
                          <span className="text-[10.5px] text-ink-400 line-through ml-1.5">{formatINR(match.mrp)}</span>
                          <span className="ml-1.5 text-[10px] font-bold text-[#DB2777]">PTC</span>
                        </div>
                        <motion.button
                          type="button"
                          whileHover={{ x: 2 }}
                          onClick={() => onSelectMedicine(match)}
                          className="text-[11px] font-bold text-[#2563EB] hover:underline inline-flex items-center gap-1"
                        >
                          <span>{saltMatchCount > 0 ? `${saltMatchCount} Same-Salt` : t('fullInfoSaltMatch')}</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </motion.button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="no-hit"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="min-h-[108px] rounded-2xl bg-[#FFF7ED] border border-[#FED7AA] p-3.5 flex flex-col justify-between gap-2 text-xs text-[#9A3412]"
                    >
                      <span>No match for <strong>"{checkerQuery}"</strong>.</span>
                      <button
                        type="button"
                        onClick={() => setCheckerQuery('Pan-D')}
                        className="self-start px-3 py-1 rounded-full bg-[#0D9488] text-white text-[11px] font-bold"
                      >
                        {t('quickStockReset')}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="flex items-center justify-between text-[10.5px] text-[#475569]">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#0D9488]" />
                  {store.erpSource}
                </span>
                <span className="font-mono font-semibold text-[#0A5C61]">INR ₹ • In-Store</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
