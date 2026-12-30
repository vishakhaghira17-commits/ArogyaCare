import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Building2,
  MapPin,
  ArrowRight,
  Clock,
  CheckCircle2,
  FileSpreadsheet,
  Pill,
  Snowflake,
} from 'lucide-react'
import { MagneticButton } from './MotionPrimitives'

export function HeroCarousel({ store, mode, setMode, counts, onOpenWelcome }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const containerRef = useRef(null)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  })
  const artParallaxY = useTransform(scrollYProgress, [0, 1], [0, 36])
  const bgParallaxY = useTransform(scrollYProgress, [0, 1], [0, 22])

  const slides = [
    {
      id: 'fsda',
      mesh: 'hero-mesh-teal',
      eyebrow: `UP FSDA Circular ${store.fsdaOrderRef}`,
      eyebrowIcon: ShieldCheck,
      title: 'Verified Weekly Stock & Licensed Dispensing Desk',
      subtitle:
        'Check live counter availability, Form 20 & 21 drug licences, and duty pharmacist credentials before you walk in — built strictly with zero online checkout or Rx upload.',
      ctaPrimary: {
        label: 'Browse 20+ Medicines',
        action: () =>
          document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' }),
      },
      ctaSecondary: {
        label: 'View Store Map',
        to: '/location',
      },
      metrics: [
        { label: 'In Stock Now', value: `${counts.inStock}/${counts.total} SKUs` },
        { label: 'Form 20/21 Valid', value: 'Mar 2029' },
        { label: 'Billing Policy', value: 'Walk-In Only' },
      ],
      visual: 'compliance',
    },
    {
      id: 'hospital',
      mesh: 'hero-mesh-slate',
      eyebrow: 'Hospital & Generic Salt Transparency',
      eyebrowIcon: Building2,
      title: 'Compare Generic Salts, PTR, PTC & Same-Salt Alternatives',
      subtitle:
        'Switch to Hospital Pharmacy Mode to reveal exact active salt compositions, Price to Retailer (PTR), Price to Consumer (PTC), and in-stock equivalent brands.',
      ctaPrimary: {
        label: mode === 'hospital' ? 'Hospital Mode Active' : 'Switch to Hospital Mode',
        action: () => {
          setMode('hospital')
          document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' })
        },
      },
      ctaSecondary: {
        label: 'Owner CSV Portal',
        to: '/admin',
      },
      metrics: [
        { label: 'Price Layers', value: 'PTR • PTC • MRP' },
        { label: 'Same-Salt Matches', value: '5 Pairs Live' },
        { label: 'ERP Sync Source', value: 'Marg ERP 9+' },
      ],
      visual: 'pricing',
    },
    {
      id: 'location',
      mesh: 'hero-mesh-emerald',
      eyebrow: 'Opp. Civil Hospital Gate No. 2 • Hazratganj',
      eyebrowIcon: Clock,
      title: '24×7 Emergency Support & Cold-Chain Insulin Desk',
      subtitle:
        'Save medicines to your Counter List on your phone, check same-salt stock in seconds, and show your slip directly at our Shahnajaf Road billing counter in Lucknow.',
      ctaPrimary: {
        label: 'Get Directions',
        to: '/location',
      },
      ctaSecondary: {
        label: 'Set Your Lucknow PIN',
        action: onOpenWelcome,
      },
      metrics: [
        { label: 'Cold Storage', value: '2°C – 8°C Logged' },
        { label: 'Civil Hospital', value: '45 m Walk' },
        { label: 'Night Window', value: 'Open via Bell' },
      ],
      visual: 'desk',
    },
  ]

  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length)
    }, 6200)
    return () => clearInterval(timer)
  }, [paused, slides.length])

  const active = slides[index]
  const EyebrowIcon = active.eyebrowIcon

  return (
    <section
      ref={containerRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative overflow-hidden border-b border-ink-200/80"
      aria-label="Featured highlights"
    >
      <div className={`relative transition-colors duration-700 ${active.mesh}`}>
        {/* Scroll-linked subtle engineering grid */}
        <motion.div
          style={{ y: bgParallaxY }}
          aria-hidden="true"
          className="hero-grid-overlay pointer-events-none absolute inset-0"
        />

        <div className="relative max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9 lg:py-10 min-h-[300px] sm:min-h-[330px] flex items-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center"
            >
              {/* Left Content Column */}
              <div className="lg:col-span-7 text-white space-y-4">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/12 border border-white/20 text-[11px] font-semibold tracking-wide text-brand-100 backdrop-blur-sm verified-sweep">
                  <EyebrowIcon className="w-3.5 h-3.5 text-emerald-300" />
                  <span>{active.eyebrow}</span>
                </div>

                <h1 className="font-display text-2xl sm:text-3xl lg:text-[38px] font-extrabold leading-[1.12] tracking-[-0.025em] text-white max-w-2xl">
                  {active.title}
                </h1>

                <p className="text-[13.5px] sm:text-[14.5px] leading-relaxed text-white/80 max-w-xl">
                  {active.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {active.ctaPrimary.to ? (
                    <Link
                      to={active.ctaPrimary.to}
                      className="inline-flex items-center gap-2 rounded-xl bg-white text-ink-900 px-5 py-2.5 text-[13px] font-bold hover:bg-brand-50 transition-colors shadow-sm"
                    >
                      <span>{active.ctaPrimary.label}</span>
                      <ArrowRight className="w-4 h-4 text-brand-700" />
                    </Link>
                  ) : (
                    <MagneticButton
                      onClick={active.ctaPrimary.action}
                      className="inline-flex items-center gap-2 rounded-xl bg-white text-ink-900 px-5 py-2.5 text-[13px] font-bold hover:bg-brand-50 transition-colors shadow-sm"
                    >
                      <span>{active.ctaPrimary.label}</span>
                      <ArrowRight className="w-4 h-4 text-brand-700" />
                    </MagneticButton>
                  )}

                  {active.ctaSecondary.to ? (
                    <Link
                      to={active.ctaSecondary.to}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 backdrop-blur-sm text-white px-4 py-2.5 text-[13px] font-semibold hover:bg-white/20 transition-colors"
                    >
                      <span>{active.ctaSecondary.label}</span>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={active.ctaSecondary.action}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 backdrop-blur-sm text-white px-4 py-2.5 text-[13px] font-semibold hover:bg-white/20 transition-colors"
                    >
                      <span>{active.ctaSecondary.label}</span>
                    </button>
                  )}
                </div>

                {/* Compact KPI inline bar */}
                <div className="pt-2 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/15 max-w-xl">
                  {active.metrics.map((m) => (
                    <div key={m.label} className="leading-tight">
                      <div className="text-[10.5px] uppercase tracking-wider text-white/60 font-medium">
                        {m.label}
                      </div>
                      <div className="text-[13px] font-bold text-white tnum">{m.value}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Structured Vector Product Card Panel (Desktop + Tablet) */}
              <motion.div
                style={{ y: artParallaxY }}
                className="hidden md:flex lg:col-span-5 justify-end"
              >
                <HeroVisualCard type={active.visual} store={store} counts={counts} />
              </motion.div>
            </motion.div>
          </AnimatePresence>

          {/* Carousel Controls */}
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev - 1 + slides.length) % slides.length)}
            aria-label="Previous slide"
            className="hidden sm:flex absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 border border-white/15 text-white items-center justify-center backdrop-blur-sm transition-colors z-20"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
            aria-label="Next slide"
            className="hidden sm:flex absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 border border-white/15 text-white items-center justify-center backdrop-blur-sm transition-colors z-20"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Bottom slide indicator strip */}
        <div className="relative max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pb-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {slides.map((s, i) => {
              const isActive = i === index
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  className="group py-1 focus:outline-none"
                >
                  <span
                    className={`block h-1.5 rounded-full overflow-hidden transition-all duration-300 ${
                      isActive ? 'w-10 bg-white/30' : 'w-4 bg-white/25 group-hover:bg-white/45'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        key={`${index}-${paused}`}
                        initial={{ width: '0%' }}
                        animate={{ width: paused ? '30%' : '100%' }}
                        transition={{ duration: paused ? 0.2 : 6.2, ease: 'linear' }}
                        className="block h-full bg-white rounded-full"
                      />
                    )}
                  </span>
                </button>
              )
            })}
          </div>
          <span className="text-[11px] font-mono text-white/65">
            0{index + 1} / 0{slides.length}
          </span>
        </div>

        {/* Subtle curved SVG bottom divider into white band */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 28"
          preserveAspectRatio="none"
          className="block w-full h-4 sm:h-6 text-white fill-current -mb-px"
        >
          <path d="M0,28 L0,10 Q720,30 1440,10 L1440,28 Z" />
        </svg>
      </div>
    </section>
  )
}

function HeroVisualCard({ type, store, counts }) {
  if (type === 'pricing') {
    return (
      <div className="w-full max-w-[390px] rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-4 text-white shadow-2xl space-y-3">
        <div className="flex items-center justify-between border-b border-white/15 pb-2.5">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-sky-400/20 flex items-center justify-center">
              <FileSpreadsheet className="w-4 h-4 text-sky-200" />
            </span>
            <div>
              <div className="text-xs font-bold">Hospital Mode Breakdown</div>
              <div className="text-[10px] text-white/65">Sample: Amoxycillin + Clavulanic 625mg</div>
            </div>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 border border-emerald-300/25">
            LIVE
          </span>
        </div>

        <div className="space-y-2">
          <div className="rounded-xl bg-white/95 text-ink-900 p-3 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold">Augmentin 625 Duo</div>
              <div className="text-[10.5px] text-ink-500">GSK India • Strip of 10</div>
            </div>
            <div className="text-right font-mono tnum">
              <div className="text-[10px] text-ink-500">PTR ₹162.80</div>
              <div className="text-xs font-bold text-brand-700">PTC ₹196.00</div>
            </div>
          </div>
          <div className="rounded-xl bg-white/90 text-ink-900 p-3 flex items-center justify-between">
            <div>
              <div className="text-xs font-bold flex items-center gap-1.5">
                Moxikind-CV 625
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                  SAME SALT
                </span>
              </div>
              <div className="text-[10.5px] text-ink-500">Mankind Pharma • Strip of 10</div>
            </div>
            <div className="text-right font-mono tnum">
              <div className="text-[10px] text-ink-500">PTR ₹121.50</div>
              <div className="text-xs font-bold text-emerald-700">PTC ₹158.00</div>
            </div>
          </div>
        </div>
        <div className="text-[10.5px] text-sky-100/80 flex items-center justify-between pt-0.5">
          <span>Generic-salt matched automatically</span>
          <span className="font-mono font-semibold text-emerald-300">Save ₹38.00</span>
        </div>
      </div>
    )
  }

  if (type === 'desk') {
    return (
      <div className="w-full max-w-[390px] rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-4 text-white shadow-2xl space-y-3">
        <div className="flex items-center gap-2.5 border-b border-white/15 pb-2.5">
          <span className="w-8 h-8 rounded-lg bg-emerald-400/25 flex items-center justify-center">
            <MapPin className="w-4 h-4 text-emerald-200" />
          </span>
          <div>
            <div className="text-xs font-bold">Hazratganj Counter Status</div>
            <div className="text-[10.5px] text-emerald-200">Open Now • Opp. Civil Hospital Gate 2</div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-xl bg-white/12 border border-white/15 p-3">
            <Snowflake className="w-4 h-4 text-sky-200 mb-1.5" />
            <div className="font-bold tnum">4.2°C</div>
            <div className="text-[10px] text-white/70">Insulin Fridge Temp</div>
          </div>
          <div className="rounded-xl bg-white/12 border border-white/15 p-3">
            <Pill className="w-4 h-4 text-emerald-200 mb-1.5" />
            <div className="font-bold tnum">{counts.inStock} SKUs</div>
            <div className="text-[10px] text-white/70">Ready at Desk 1–3</div>
          </div>
        </div>
        <div className="rounded-xl bg-black/20 px-3 py-2 flex items-center justify-between text-[11px]">
          <span className="text-white/75">Duty Pharmacist</span>
          <span className="font-semibold text-white">{store.pharmacist.name}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-[430px] rounded-2xl bg-white/10 backdrop-blur-md border border-white/25 overflow-hidden shadow-2xl">
      <div className="relative h-44 w-full overflow-hidden">
        <img
          src="/images/hero-pharmacist.jpg"
          alt="ArogyaCare Pharmacy Registered Pharmacist Desk"
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B2535]/80 via-transparent to-transparent" />
        <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#16A34A] text-white text-[10px] font-bold shadow">
          <span className="w-1.5 h-1.5 rounded-full bg-[#DCFCE7] animate-pulse" />
          VERIFIED
        </span>
        <div className="absolute bottom-2.5 left-3.5 right-3.5 text-white">
          <div className="text-xs font-extrabold">{store.name} • {store.fsdaOrderRef}</div>
          <div className="text-[10.5px] text-teal-100">Walk-In Counter Only • Zero Online Checkout</div>
        </div>
      </div>
      <div className="p-3.5 grid grid-cols-2 gap-2 text-[11px] text-white">
        <div className="rounded-xl bg-white/10 p-2.5 border border-white/10">
          <div className="text-white/65 text-[10px]">Form 20 (Retail)</div>
          <div className="font-mono font-bold mt-0.5 truncate">{store.form20Number}</div>
        </div>
        <div className="rounded-xl bg-white/10 p-2.5 border border-white/10">
          <div className="text-white/65 text-[10px]">Form 21 (Sch C/C1)</div>
          <div className="font-mono font-bold mt-0.5 truncate">{store.form21Number}</div>
        </div>
      </div>
    </div>
  )
}
