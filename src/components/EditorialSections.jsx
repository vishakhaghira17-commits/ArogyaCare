import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  Play,
  X,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Newspaper,
  Sun,
  Award,
  CheckCircle2,
  BookOpen,
  Sparkles,
  ArrowRight,
  Layers,
} from 'lucide-react'
import {
  WELLNESS_VIDEOS,
  HEALTH_NEWS,
  IN_SEASON_CARDS,
  SPECIALIST_SPEAK,
} from '../data/editorial'
import { formatINR } from '../data/medicines'
import { ParallaxFloat } from './MotionPrimitives'

// Reusable section header matching Netmeds-style density
export function SectionHeader({
  eyebrow,
  eyebrowColor = 'text-[#0A5C61]',
  title,
  subtitle,
  viewAllTo = '/health-corner',
  viewAllLabel = 'View All',
  dark = false,
  onScrollLeft,
  onScrollRight,
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && (
          <div className={`text-[10.5px] font-bold uppercase tracking-[0.14em] mb-1 ${dark ? 'text-[#FED7AA]' : eyebrowColor}`}>
            {eyebrow}
          </div>
        )}
        <h2
          className={`font-display text-lg sm:text-xl font-extrabold tracking-tight ${
            dark ? 'text-white' : 'text-[#0F172A]'
          }`}
        >
          {title}
        </h2>
        {subtitle && (
          <p className={`text-xs mt-0.5 ${dark ? 'text-slate-300' : 'text-[#475569]'}`}>
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {onScrollLeft && onScrollRight && (
          <div className="hidden sm:flex items-center gap-1.5 mr-1">
            <button
              type="button"
              onClick={onScrollLeft}
              aria-label={`Scroll ${title} left`}
              className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
                dark
                  ? 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                  : 'border-ink-200 bg-white text-ink-700 hover:border-[#0A5C61] hover:text-[#0A5C61]'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onScrollRight}
              aria-label={`Scroll ${title} right`}
              className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors ${
                dark
                  ? 'border-white/20 bg-white/10 text-white hover:bg-white/20'
                  : 'border-ink-200 bg-white text-ink-700 hover:border-[#0A5C61] hover:text-[#0A5C61]'
              }`}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
        {viewAllTo && (
          <Link
            to={viewAllTo}
            className={`inline-flex items-center gap-1 text-xs font-bold whitespace-nowrap transition-colors ${
              dark ? 'text-[#FDBA74] hover:text-white' : 'text-[#DB2777] hover:text-[#BE185D]'
            }`}
          >
            <span>{viewAllLabel}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>
    </div>
  )
}

// 1. Ocean-to-Cobalt Rounded Band (#0277BD -> #1E40AF) with Coral Countdown Badge
export function PriceWatchBand({ medicines, onSelectMedicine }) {
  const [secondsLeft, setSecondsLeft] = useState(4 * 86400 + 14 * 3600 + 28 * 60 + 44)

  useEffect(() => {
    const t = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 7 * 86400))
    }, 1000)
    return () => clearInterval(t)
  }, [])

  const days = Math.floor(secondsLeft / 86400)
  const hrs = Math.floor((secondsLeft % 86400) / 3600)
  const mins = Math.floor((secondsLeft % 3600) / 60)
  const secs = secondsLeft % 60

  const topTransparent = [...medicines]
    .filter((m) => m.status === 'in_stock' && m.mrp > m.ptc)
    .map((m) => ({
      ...m,
      pctBelowMrp: Math.round(((m.mrp - m.ptc) / m.mrp) * 100),
    }))
    .sort((a, b) => b.pctBelowMrp - a.pctBelowMrp)
    .slice(0, 4)

  return (
    <section id="price-watch" className="relative isolate overflow-x-clip bg-white py-8 md:py-10 scroll-mt-[120px]" aria-label="Weekly Price-Watch and Audit">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative rounded-2xl band-ocean-stripes text-white p-5 sm:p-7 overflow-hidden shadow-cardHover"
        >
          {/* Decorative parallax radial orb (strictly out of document flow) */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
            <ParallaxFloat offset={24} className="absolute -top-24 -right-20 w-72 h-72">
              <div className="w-72 h-72 rounded-full bg-[#F97316]/30 blur-3xl" />
            </ParallaxFloat>
          </div>

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F97316] text-white text-[10.5px] font-extrabold uppercase tracking-wider shadow-glowCoral">
                  <Clock className="w-3 h-3" />
                  Next Weekly Audit: {days}d {String(hrs).padStart(2, '0')}h {String(mins).padStart(2, '0')}m {String(secs).padStart(2, '0')}s
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[10.5px] font-semibold">
                  <ShieldCheck className="w-3 h-3 text-[#86EFAC]" />
                  PTR / PTC Counter Transparency
                </span>
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight">
                Weekly Price-Watch &amp; Audit Snapshot
              </h2>
              <p className="text-xs sm:text-[13px] text-sky-100/90 max-w-2xl">
                Informational comparison of Consumer/In-Patient Price (PTC) and Wholesale Purchase Price (PTR) below statutory MRP — strictly walk-in counter billing only.
              </p>
            </div>

            <button
              type="button"
              onClick={() => document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' })}
              className="self-start lg:self-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-[#1E40AF] text-xs font-extrabold hover:bg-[#EFF6FF] transition-colors shadow-sm shrink-0"
            >
              <span>Inspect Full Catalog</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {topTransparent.map((med, idx) => (
              <motion.button
                key={med.id}
                type="button"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.15 }}
                transition={{ duration: 0.32, delay: idx * 0.05 }}
                whileHover={{ y: -3 }}
                onClick={() => onSelectMedicine(med)}
                className="text-left rounded-2xl bg-white text-[#0F172A] p-3.5 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between gap-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="inline-flex px-2 py-0.5 rounded-full bg-[#FDF2F8] border border-[#FBCFE8] text-[#DB2777] text-[10px] font-extrabold font-mono">
                      {med.pctBelowMrp}% below MRP
                    </span>
                    <div className="font-display font-bold text-sm text-[#0F172A] truncate mt-1.5">
                      {med.brand}
                    </div>
                    <div className="text-[11px] text-[#475569] truncate">
                      {med.manufacturer} • {med.packSize}
                    </div>
                  </div>
                  <Layers className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                </div>

                <div className="pt-2 border-t border-ink-100 grid grid-cols-3 gap-1 text-center font-mono tnum">
                  <div>
                    <div className="text-[9px] font-sans font-semibold text-ink-400">PTR</div>
                    <div className="text-[11px] font-bold text-ink-700">{formatINR(med.ptr)}</div>
                  </div>
                  <div className="rounded bg-[#EFF6FF] py-0.5">
                    <div className="text-[9px] font-sans font-bold text-[#2563EB]">PTC</div>
                    <div className="text-[11px] font-extrabold text-[#1E40AF]">{formatINR(med.ptc)}</div>
                  </div>
                  <div>
                    <div className="text-[9px] font-sans font-semibold text-ink-400">MRP</div>
                    <div className="text-[11px] text-ink-400 line-through">{formatINR(med.mrp)}</div>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}

// 2. Dark Midnight Slate (#0F172A) Health & Wellness Videos Band
export function WellnessVideosBand({ onWatchVideo }) {
  const scrollRef = useRef(null)
  const scrollBy = (dir) => scrollRef.current?.scrollBy({ left: dir * 340, behavior: 'smooth' })

  return (
    <section className="relative isolate overflow-x-clip band-midnight bg-wa-pharmacy-dark text-white py-9 sm:py-11 border-y border-white/10" aria-label="Health and Wellness Videos">
      <div aria-hidden="true" className="hero-grid-overlay absolute inset-0 -z-10 pointer-events-none opacity-80" />
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <SectionHeader
          eyebrow="Pharmacist Video Desk"
          title="Health & Wellness Videos"
          subtitle="Short educational guides on reading strips, cold-chain insulin, inhalers & antibiotic safety"
          viewAllTo="/health-corner"
          dark
          onScrollLeft={() => scrollBy(-1)}
          onScrollRight={() => scrollBy(1)}
        />

        <div ref={scrollRef} className="grid grid-flow-col auto-cols-[278px] sm:auto-cols-[310px] lg:grid-flow-row lg:grid-cols-4 gap-4 overflow-x-auto no-scrollbar pb-1 snap-x">
          {WELLNESS_VIDEOS.map((vid, idx) => (
            <motion.article
              key={vid.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.15 }}
              transition={{ duration: 0.36, delay: idx * 0.06 }}
              className="group snap-start rounded-2xl bg-white/[0.06] border border-white/12 hover:border-[#F97316]/60 overflow-hidden flex flex-col transition-all hover:shadow-cardHover"
            >
              {/* Glowing Gradient Thumbnail */}
              <button
                type="button"
                onClick={() => onWatchVideo(vid)}
                className={`relative h-[168px] w-full bg-gradient-to-br ${vid.accent} flex items-center justify-center overflow-hidden text-left`}
              >
                <div className="hero-grid-overlay absolute inset-0 opacity-60 transition-transform duration-500 group-hover:scale-110" />
                <span className="relative z-10 w-14 h-14 rounded-full bg-white/20 backdrop-blur-md border border-white/40 flex items-center justify-center shadow-glowCoral transition-transform duration-300 group-hover:scale-110">
                  <span className="w-10 h-10 rounded-full bg-[#F97316] flex items-center justify-center">
                    <Play className="w-5 h-5 fill-white text-white ml-0.5" />
                  </span>
                </span>
                <span className="absolute top-3 left-3 z-10 px-2 py-0.5 rounded-full bg-black/35 backdrop-blur-sm border border-white/20 text-[10px] font-bold text-white">
                  {vid.topic}
                </span>
                <span className="absolute bottom-3 right-3 z-10 px-2 py-0.5 rounded bg-black/55 font-mono text-[10.5px] font-bold text-white tnum">
                  {vid.duration}
                </span>
              </button>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="font-display text-[14px] font-bold text-white leading-snug line-clamp-2 group-hover:text-[#FDBA74] transition-colors">
                    {vid.title}
                  </h3>
                  <p className="text-[11.5px] text-slate-300/90 mt-1">{vid.speaker}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onWatchVideo(vid)}
                  className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#FDBA74]/60 text-[#FED7AA] hover:bg-[#F97316] hover:border-[#F97316] hover:text-white text-[11px] font-bold transition-colors"
                >
                  <Play className="w-3 h-3" />
                  <span>Watch Guide</span>
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}

// 3. Health News & Safety Alerts (4-column crisp #FFFFFF band)
export function HealthNewsBand({ onReadArticle }) {
  return (
    <section className="bg-white py-8 sm:py-10 border-b border-ink-200" aria-label="Health News and Safety Alerts">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <SectionHeader
          eyebrow="Safety & Bulletins"
          eyebrowColor="text-[#DC2626]"
          title="Health News & Safety Alerts"
          subtitle="Verified advisories, UP FSDA compliance notes & seasonal awareness"
          viewAllTo="/health-corner"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {HEALTH_NEWS.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.15 }}
              transition={{ duration: 0.34, delay: idx * 0.05 }}
              whileHover={{ y: -3 }}
              className="rounded-2xl bg-white border border-ink-200 hover:border-[#0A5C61]/40 shadow-card hover:shadow-cardHover overflow-hidden flex flex-col transition-all"
            >
              <div className={`h-24 bg-gradient-to-br ${item.gradient} p-3.5 flex items-start justify-between border-b border-ink-100`}>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${item.badgeColor}`}>
                  {item.badge}
                </span>
                <span
                  className="w-9 h-9 rounded-xl bg-white/90 shadow-sm flex items-center justify-center"
                  style={{ color: item.iconColor }}
                >
                  {idx === 0 ? <AlertTriangle className="w-4 h-4" /> : <Newspaper className="w-4 h-4" />}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="text-[10.5px] font-mono text-ink-400">{item.date}</div>
                  <h3 className="font-display text-[13.5px] font-bold text-[#0F172A] leading-snug mt-1 line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-[11.5px] text-[#475569] mt-1.5 line-clamp-3 leading-relaxed">
                    {item.excerpt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onReadArticle({
                      ...item,
                      author: 'ArogyaCare Editorial Desk',
                      readTime: '3 min read',
                      accent: item.iconColor,
                    })
                  }
                  className="self-start text-xs font-bold text-[#0A5C61] hover:text-[#DB2777] inline-flex items-center gap-1 transition-colors"
                >
                  <span>Read more</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}

// 4. Warm Peach / Cream (#FFF7ED) In Season Nutrition Band
export function InSeasonBand({ onReadArticle }) {
  return (
    <section className="relative isolate overflow-x-clip band-butter-sun py-8 sm:py-10 border-b border-[#FDE68A]/70" aria-label="In Season Winter Wellness">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <SectionHeader
          eyebrow="Winter Wellness & Nutrition"
          eyebrowColor="text-[#EA580C]"
          title="In Season: Lucknow Winter Care"
          subtitle="Practical nutrition, skin-barrier & morning blood-pressure habits for December–January"
          viewAllTo="/health-corner"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {IN_SEASON_CARDS.map((card, idx) => (
            <motion.article
              key={card.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.15 }}
              transition={{ duration: 0.34, delay: idx * 0.05 }}
              whileHover={{ y: -3 }}
              className="rounded-2xl bg-white border border-[#FED7AA]/80 shadow-card hover:shadow-cardHover overflow-hidden flex flex-col transition-all"
            >
              <div className={`h-24 bg-gradient-to-br ${card.cardTint} p-3.5 flex items-center justify-between border-b border-ink-100`}>
                <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${card.tagClass}`}>
                  {card.tag}
                </span>
                <span
                  className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center"
                  style={{ color: card.accent }}
                >
                  {idx % 2 === 0 ? <Sun className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="font-display text-[14px] font-bold text-[#0F172A] leading-snug">
                    {card.title}
                  </h3>
                  <p className="text-[11.5px] text-[#475569] mt-1.5 leading-relaxed">
                    {card.excerpt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onReadArticle({
                      ...card,
                      badge: card.tag,
                      date: '19 Dec 2026',
                      author: 'Clinical Nutrition Team',
                      readTime: '4 min read',
                      gradient: card.cardTint,
                    })
                  }
                  className="self-start text-xs font-bold text-[#EA580C] hover:text-[#C2410C] inline-flex items-center gap-1"
                >
                  <span>Read guide</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}

// 5. Sky-to-Cobalt Framed Portrait Cards: Pharmacist & Specialist Speak
export function SpecialistSpeakBand({ onReadArticle }) {
  return (
    <section className="relative isolate overflow-x-clip bg-[#EBF2FE] py-8 sm:py-10 border-b border-[#DBEAFE]" aria-label="Pharmacist and Specialist Speak">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <SectionHeader
          eyebrow="Educational Desk"
          eyebrowColor="text-[#2563EB]"
          title="Pharmacist & Specialist Speak"
          subtitle="Clear, plain-language guidance — strictly educational (no paid consultations or bookings)"
          viewAllTo="/health-corner"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SPECIALIST_SPEAK.map((sp, idx) => (
            <motion.article
              key={sp.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.15 }}
              transition={{ duration: 0.36, delay: idx * 0.06 }}
              whileHover={{ y: -3 }}
              className="rounded-2xl bg-gradient-to-b from-[#EFF6FF] via-white to-white border border-[#BFDBFE] shadow-card hover:shadow-cardHover overflow-hidden flex flex-col transition-all"
            >
              {/* Sky-to-Cobalt framed header */}
              <div className={`bg-gradient-to-r ${sp.frameGradient} p-4 text-white flex items-center gap-3`}>
                {sp.photoUrl ? (
                  <img
                    src={sp.photoUrl}
                    alt={sp.name}
                    className="w-14 h-14 rounded-xl object-cover object-top ring-2 ring-white/70 shadow-sm shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-white/20 backdrop-blur-sm ring-2 ring-white/60 flex items-center justify-center font-display font-extrabold text-lg shrink-0">
                    {sp.initials}
                  </div>
                )}
                <div className="min-w-0 leading-tight">
                  <div className="font-display font-bold text-sm truncate">{sp.name}</div>
                  <div className="text-[11px] text-sky-100 truncate mt-0.5">{sp.role}</div>
                  <span className="mt-1.5 inline-flex px-2 py-0.5 rounded-full bg-[#0F172A]/75 text-white text-[9.5px] font-bold uppercase tracking-wider">
                    {sp.topic}
                  </span>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <h3 className="font-display text-[13.5px] font-bold text-[#0F172A] leading-snug line-clamp-2">
                    {sp.title}
                  </h3>
                  <p className="text-[11.5px] text-[#475569] mt-1.5 line-clamp-3 leading-relaxed">
                    {sp.excerpt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onReadArticle({
                      ...sp,
                      badge: sp.topic,
                      date: sp.year === '2025' ? '14 Nov 2025' : '08 Dec 2026',
                      author: `${sp.name} (${sp.role})`,
                      readTime: '5 min read',
                      gradient: 'from-[#EFF6FF] via-[#F5F3FF] to-[#FFFFFF]',
                      accent: '#2563EB',
                    })
                  }
                  className="self-start text-xs font-bold text-[#2563EB] hover:text-[#1E40AF] inline-flex items-center gap-1"
                >
                  <span>Read more</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}

// Video Guide Preview Modal
export function VideoGuideModal({ video, onClose }) {
  return (
    <AnimatePresence>
      {video && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0F172A]/75 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="relative w-full max-w-[540px] rounded-2xl bg-white shadow-popover overflow-hidden border border-ink-200"
          >
            <div className={`relative h-48 bg-gradient-to-br ${video.accent} text-white p-5 flex flex-col justify-between`}>
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-black/30 border border-white/25 text-[10.5px] font-bold">
                  {video.topic} • {video.duration}
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close video guide"
                  className="p-1.5 rounded-lg bg-black/30 hover:bg-black/50 text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-12 h-12 rounded-full bg-[#F97316] flex items-center justify-center shadow-glowCoral shrink-0">
                  <Play className="w-5 h-5 fill-white ml-0.5" />
                </span>
                <div>
                  <h3 className="font-display font-extrabold text-base sm:text-lg leading-tight">
                    {video.title}
                  </h3>
                  <div className="text-xs text-white/80 mt-0.5">{video.speaker}</div>
                </div>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-xs sm:text-[13px] text-[#475569] leading-relaxed">
                {video.summary}
              </p>
              <div className="rounded-xl bg-[#F5F8F8] border border-ink-200 p-3.5 space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C61]">
                  Key Takeaways
                </div>
                {video.keyPoints.map((pt) => (
                  <div key={pt} className="flex items-start gap-2 text-xs text-[#0F172A]">
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </div>
                ))}
              </div>
              <div className="text-[11px] text-ink-500">
                Educational preview only — consult your prescribing physician or our Hazratganj duty pharmacist for personal medical advice.
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

// Article Reader Drawer (Desktop side sheet / Mobile bottom sheet)
export function ArticleReaderDrawer({ article, onClose }) {
  return (
    <AnimatePresence>
      {article && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-stretch justify-end no-print"
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0F172A]/60 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ y: 48, opacity: 0.5 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 48, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative w-full sm:max-w-[500px] max-h-[90vh] sm:max-h-full sm:h-full rounded-t-3xl sm:rounded-none bg-white shadow-2xl flex flex-col overflow-hidden border-t sm:border-t-0 sm:border-l border-ink-200"
          >
            <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
              <div className="w-10 h-1 rounded-full bg-ink-300" />
            </div>

            <div className="px-5 py-3.5 border-b border-ink-200 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0A5C61]">
                <BookOpen className="w-4 h-4" />
                <span>Health Library Article</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close article"
                className="p-2 rounded-lg border border-ink-200 text-ink-600 hover:bg-ink-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              <div className={`rounded-2xl bg-gradient-to-br ${article.gradient || 'from-[#E6F4F3] to-white'} border border-ink-200 p-4`}>
                <span className="inline-flex px-2.5 py-0.5 rounded-full bg-[#0F172A] text-white text-[10px] font-bold uppercase tracking-wider">
                  {article.badge || article.category}
                </span>
                <h2 className="font-display text-xl font-extrabold text-[#0F172A] leading-tight mt-2.5">
                  {article.title}
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#475569]">
                  <span className="font-semibold text-[#0F172A]">{article.author}</span>
                  <span>•</span>
                  <span className="font-mono">{article.date}</span>
                  {article.readTime && (
                    <>
                      <span>•</span>
                      <span>{article.readTime}</span>
                    </>
                  )}
                </div>
              </div>

              <p className="text-sm font-medium text-[#0F172A] leading-relaxed">
                {article.excerpt}
              </p>

              <div className="space-y-3 text-[13.5px] text-[#475569] leading-relaxed">
                {(article.body || []).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>

              <div className="rounded-xl bg-[#F5F3FF] border border-[#DDD6FE] p-3.5 text-[11.5px] text-[#5B21B6] flex items-start gap-2">
                <Award className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Educational Notice:</strong> Published for general awareness only. No paid consultations, lab bookings, or online prescriptions are offered on this portal.
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
