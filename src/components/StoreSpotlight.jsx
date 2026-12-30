import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useInView, useScroll, useTransform } from 'framer-motion'
import {
  MapPin,
  Phone,
  ShieldCheck,
  QrCode,
  Navigation,
  Clock,
  Award,
} from 'lucide-react'
import { MagneticButton } from './MotionPrimitives'

export function StoreSpotlight({ store, onOpenQrQuick }) {
  const sectionRef = useRef(null)
  const inView = useInView(sectionRef, {
    once: false,
    amount: 'some',
    margin: '0px 0px -20% 0px',
  })
  const [showSkeleton, setShowSkeleton] = useState(true)

  // ~280ms Skeleton Handoff shimmer reveal every time user scrolls onto section
  useEffect(() => {
    if (!inView) {
      setShowSkeleton(true)
      return
    }
    const timer = window.setTimeout(() => setShowSkeleton(false), 280)
    return () => window.clearTimeout(timer)
  }, [inView])

  // Subtle viewport-center scroll-driven 3D tilt/lift (active on BOTH desktop and phones!)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  })
  const scrollRotateX = useTransform(scrollYProgress, [0, 0.5, 1], [3, 0, -2.5])
  const scrollY = useTransform(scrollYProgress, [0, 0.5, 1], [14, 0, -10])

  return (
    <section
      ref={sectionRef}
      className="relative isolate overflow-x-clip bg-gradient-to-br from-[#FFF4E6] to-[#FFEDD5] bg-wa-pharmacy-warm border-y border-[#FED7AA]/80 py-5 sm:py-10"
      aria-label="Store spotlight banner"
      style={{ perspective: 1200 }}
    >
      <div className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8">
        <motion.div
          style={{ rotateX: scrollRotateX, y: scrollY }}
          whileHover={{ y: -4, rotateX: 0.8 }}
          whileTap={{ scale: 0.992 }}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          className="rounded-2xl sm:rounded-3xl bg-white border border-[#9DD4D0]/80 shadow-card hover:shadow-cardHover overflow-hidden min-h-[260px] sm:min-h-[340px] relative will-change-transform"
        >
          <AnimatePresence mode="wait">
            {showSkeleton ? (
              <motion.div
                key="spotlight-skel"
                initial={{ opacity: 0.65 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="relative min-h-[340px] grid grid-cols-1 lg:grid-cols-12 overflow-hidden"
              >
                <motion.div
                  aria-hidden="true"
                  initial={{ x: '-100%' }}
                  animate={{ x: '100%' }}
                  transition={{ duration: 0.55, ease: 'easeInOut' }}
                  className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-r from-transparent via-white/85 to-transparent"
                />
                <div className="lg:col-span-7 p-6 sm:p-8 space-y-4">
                  <div className="flex gap-2">
                    <div className="h-6 w-44 rounded-full bg-slate-200/80" />
                    <div className="h-6 w-32 rounded-full bg-teal-100/80" />
                  </div>
                  <div className="h-9 w-4/5 rounded-xl bg-slate-200/80" />
                  <div className="h-4 w-3/4 rounded-lg bg-slate-100" />
                  <div className="h-20 w-full max-w-xl rounded-2xl bg-slate-100" />
                  <div className="flex gap-3 pt-1">
                    <div className="h-10 w-36 rounded-xl bg-teal-200/60" />
                    <div className="h-10 w-36 rounded-xl bg-slate-200/70" />
                  </div>
                </div>
                <div className="lg:col-span-5 min-h-[260px] bg-teal-50/70" />
              </motion.div>
            ) : (
              <motion.div
                key="spotlight-live"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-1 lg:grid-cols-12 min-h-[340px]"
              >
                {/* Left Content */}
                <div className="lg:col-span-7 p-4 sm:p-8 flex flex-col justify-between gap-3.5 sm:gap-5">
                  <div className="space-y-2 sm:space-y-3">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:py-1 rounded-full bg-[#DCFCE7] border border-[#86EFAC] text-[#15803D] text-[10px] sm:text-[11px] font-bold">
                        <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#16A34A] animate-pulse" />
                        Open Now • Walk-In Counter Active
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 sm:py-1 rounded-full bg-[#E6F4F3] border border-[#9DD4D0] text-[#074F4B] text-[10px] sm:text-[11px] font-bold verified-sweep">
                        <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                        Counter QR Verified
                      </span>
                    </div>

                    <h2 className="font-display text-lg sm:text-3xl font-extrabold text-[#0F172A] tracking-tight leading-tight">
                      Visit {store.name} — Opposite Civil Hospital Gate No. 2
                    </h2>
                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed max-w-xl">
                      {store.addressLine1}, {store.addressLine2}, {store.city} – {store.pincode}. Show your saved Visit List at Desk 1 or consult directly with our registered pharmacist on duty.
                    </p>
                  </div>

                  {/* Pharmacist highlight bar */}
                  <div className="rounded-2xl bg-[#F5F8F8] border border-ink-200/80 p-3.5 flex items-center gap-3.5 max-w-xl">
                    <img
                      src={store.pharmacist.photoUrl}
                      alt={store.pharmacist.name}
                      className="w-12 h-14 rounded-xl object-cover object-top border border-[#9DD4D0] shrink-0"
                    />
                    <div className="min-w-0 text-xs leading-snug">
                      <div className="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wider text-[#0B6E69]">
                        <Award className="w-3 h-3" />
                        Registered Pharmacist On Duty
                      </div>
                      <div className="font-display font-bold text-sm text-[#0F172A] truncate">
                        {store.pharmacist.name} ({store.pharmacist.qualification})
                      </div>
                      <div className="font-mono text-[11px] text-[#475569]">
                        {store.pharmacist.uppcId} • {store.pharmacist.shift}
                      </div>
                    </div>
                  </div>

                  {/* CTAs */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <MagneticButton
                      onClick={() => (window.location.href = `tel:${store.phone.replace(/\s+/g, '')}`)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B6E69] hover:bg-[#074F4B] text-white text-xs sm:text-[13px] font-bold transition-colors shadow-sm"
                    >
                      <Phone className="w-4 h-4" />
                      <span className="tnum">Call {store.phone}</span>
                    </MagneticButton>
                    <Link
                      to="/location"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F172A] hover:bg-ink-800 text-white text-xs sm:text-[13px] font-bold transition-colors"
                    >
                      <Navigation className="w-4 h-4" />
                      <span>Open Lucknow Map</span>
                    </Link>
                    <button
                      type="button"
                      onClick={onOpenQrQuick}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-ink-200 bg-white hover:border-[#0B6E69] text-[#0F172A] text-xs sm:text-[13px] font-semibold transition-colors"
                    >
                      <QrCode className="w-4 h-4 text-[#0B6E69]" />
                      <span>Counter QR</span>
                    </button>
                  </div>
                </div>

                {/* Right Map Preview Panel — FULL WIDTH edge-to-edge on mobile & desktop (no squish/scale clipping!) */}
                <div className="lg:col-span-5 relative w-full h-[260px] sm:h-[300px] lg:h-full lg:min-h-[340px] bg-[#E6F4F3] border-t lg:border-t-0 lg:border-l border-ink-200 overflow-hidden">
                  <iframe
                    key={showSkeleton ? 'loading' : 'ready'}
                    title="ArogyaCare Pharmacy Hazratganj Map"
                    src={`https://maps.google.com/maps?q=${store.coordinates.lat},${store.coordinates.lng}&z=16&output=embed`}
                    className="absolute inset-0 w-full h-full border-0 block"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 rounded-xl bg-white/95 backdrop-blur-md border border-ink-200 shadow-card px-3 py-2 flex items-center justify-between gap-2 text-[11px] z-10 pointer-events-none">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A] truncate">
                      <MapPin className="w-3.5 h-3.5 text-[#0A5C61] shrink-0" />
                      <span className="truncate">Shahnajaf Rd, Hazratganj</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#074F4B] font-mono font-semibold shrink-0">
                      <Clock className="w-3 h-3" />
                      7:30a–11p
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}
