import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import {
  Phone,
  MapPin,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  Stethoscope,
  Bone,
  Leaf,
  Layers,
  Info,
  ArrowRight,
  Clock,
} from 'lucide-react'
import { DoodleWallpaper } from './DoodleWallpaper'
import { STATUS_META, formatINR } from '../data/medicines'
import { useLanguage } from '../context/LanguageContext'

const COMPLIANCE_RIBBON_ITEMS = [
  'Form 20 & 21 Licensed Pharmacy',
  'Weekly Verified Stock Audit',
  'Generic Salt Comparison Available',
  'Hospital PTR & PTC Transparency',
  'Walk-In Billing Counter Only — Zero Online Sales',
  'DPCO, 2013 Price Awareness',
]

const HEALTH_CONCERN_TICKER = [
  'Fever & Cold Care',
  'Cardiac & Hypertension',
  'Diabetes & Cold-Chain Insulin',
  'Gastro & Acidity',
  'Respiratory & Inhalers',
  'Vitamins & Ortho',
  'Dermatology & Topicals',
  'Surgical & ICU Vials',
]

// 3-Action Counter Bar + Continuous Red Compliance Ribbon + 3 Bold Non-Promo Category Poster Cards
export function CounterRibbonBand({ store, onOpenQrQuick, onSelectCategory }) {
  const { t } = useLanguage()
  const ribbonItems = t('ribbonItems')
  return (
    <section className="relative isolate overflow-x-clip bg-[#F2F6FA] py-4 sm:py-8 border-b border-[#E2E8F0]">
      <DoodleWallpaper color="#0A5C61" opacity={0.11} parallax={16} />

      <div className="space-y-5">
        {/* 3-Action Counter Bar */}
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { label: 'In-Person Counter Desk', sub: 'Valid physical Rx for Sch H/H1', icon: ShieldCheck, bg: 'bg-white', fg: '#0D9488', onClick: () => document.getElementById('compliance-bento')?.scrollIntoView({ behavior: 'smooth' }) },
            { label: 'Call Stock Desk', sub: store.phone, icon: Phone, bg: 'bg-white', fg: '#F97316', onClick: () => (window.location.href = `tel:${store.phone.replace(/\s+/g, '')}`) },
            { label: 'Scan / Print Counter QR', sub: 'A4 & A5 UP FSDA standee', icon: QrCode, bg: 'bg-white', fg: '#2563EB', onClick: onOpenQrQuick },
          ].map((a) => {
            const Icon = a.icon
            return (
              <button
                key={a.label}
                type="button"
                onClick={a.onClick}
                className={`${a.bg} rounded-2xl border border-[#E2E8F0] hover:border-[#0D9488] shadow-sm hover:shadow-card p-3.5 flex items-center gap-3 text-left transition-all`}
              >
                <span className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: `${a.fg}18`, color: a.fg }}>
                  <Icon className="w-5 h-5" />
                </span>
                <div className="min-w-0 leading-tight">
                  <div className="font-display font-bold text-[13px] text-[#0F172A] truncate">{a.label}</div>
                  <div className="text-[11px] text-[#475569] truncate">{a.sub}</div>
                </div>
              </button>
            )
          })}
        </div>

        {/* Continuous Red Compliance Ribbon Marquee (REAL @keyframes glide!) */}
        <div className="marquee-track bg-[#DC2626] text-white py-2.5 overflow-hidden border-y border-[#B91C1C]">
          <div className="animate-marquee-left-fast items-center gap-8 pr-8 text-xs sm:text-[13px] font-bold tracking-wide">
            {[...(Array.isArray(ribbonItems) ? ribbonItems : COMPLIANCE_RIBBON_ITEMS), ...(Array.isArray(ribbonItems) ? ribbonItems : COMPLIANCE_RIBBON_ITEMS)].map((txt, i) => (
              <span key={i} className="inline-flex items-center gap-2 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FEF08A]" />
                {txt}
              </span>
            ))}
          </div>
        </div>

        {/* 3 Bold Non-Promo Category Poster Cards (ZERO "25% OFF" or "UNDER ₹299"!) */}
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: 'Health Devices & Monitors', sub: 'View MRP vs. PTC Counter Rates', bg: 'from-[#DC2626] to-[#F97316]', icon: Stethoscope, cat: 'Surgical / ICU' },
            { title: 'Orthopedics & Supports', sub: 'Check Available Sizes at Desk', bg: 'from-[#D97706] to-[#F59E0B]', icon: Bone, cat: 'Vitamins & Ortho' },
            { title: 'Ayurveda & Daily Wellness', sub: 'Browse Weekly Verified Stock', bg: 'from-[#059669] to-[#0D9488]', icon: Leaf, cat: 'Gastro & Acidity' },
          ].map((card, idx) => {
            const Icon = card.icon
            return (
              <motion.button
                key={card.title}
                type="button"
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.15 }}
                transition={{ delay: idx * 0.06 }}
                whileHover={{ y: -4 }}
                onClick={() => {
                  onSelectCategory?.(card.cat)
                  document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' })
                }}
                className={`rounded-xl sm:rounded-2xl bg-gradient-to-br ${card.bg} text-white p-3.5 sm:p-5 text-left shadow-card hover:shadow-cardHover flex items-center justify-between gap-3 sm:gap-4 transition-all`}
              >
                <div className="space-y-0.5 sm:space-y-1">
                  <div className="font-display text-sm sm:text-lg font-extrabold leading-tight">{card.title}</div>
                  <div className="text-[10.5px] sm:text-xs text-white/90 font-medium">{card.sub}</div>
                </div>
                <span className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 sm:w-6 sm:h-6" />
                </span>
              </motion.button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

// 7-Day Verification Pulse Timeline (Last 4 Weekly Audits Strip)
export function VerificationPulseStrip({ auditLog = [] }) {
  const { t } = useLanguage()
  const items = auditLog.slice(0, 4)

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-2">
      <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#16A34A] opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#16A34A]" />
            </span>
            <h2 className="font-display text-sm sm:text-base font-extrabold text-[#0F172A]">
              {t('verificationPulseTitle')}
            </h2>
          </div>
          <Link to="/admin" className="text-xs font-bold text-[#0D9488] hover:underline inline-flex items-center gap-1">
            {t('fullAuditLog')} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {items.map((row, i) => (
            <motion.div
              key={row.id}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.15 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-xl bg-white border border-[#E2E8F0] p-3 flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
              <div className="min-w-0 text-[11px] leading-snug">
                <div className="font-mono font-bold text-[#0F172A]">
                  {new Date(row.timestamp).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </div>
                <div className="text-[#475569] truncate">{row.erp} • {row.skuCount} SKUs</div>
                <div className="text-[10px] text-[#0D9488] font-semibold truncate">{row.updatedBy}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}

function AnimatedRupeeValue({ value, trigger }) {
  const [display, setDisplay] = useState(0)
  const rafRef = useRef(null)

  useEffect(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    if (!trigger) {
      setDisplay(0)
      return
    }
    const startDelay = 580
    const duration = 1050
    const startAt = performance.now() + startDelay
    const tick = (now) => {
      if (now < startAt) {
        rafRef.current = requestAnimationFrame(tick)
        return
      }
      const p = Math.min(1, (now - startAt) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setDisplay(value * eased)
      if (p < 1) rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [value, trigger])

  return <span className="font-mono font-extrabold text-[#0F172A] tnum">{formatINR(display)}</span>
}

function LiquidBarRow({ label, val, pct, gradient, waveColor, index, inView, medId }) {
  const [fillActive, setFillActive] = useState(false)

  useEffect(() => {
    if (!inView) {
      setFillActive(false)
      return
    }
    const timer = window.setTimeout(() => setFillActive(true), 600 + index * 90)
    return () => window.clearTimeout(timer)
  }, [inView, medId, index])

  return (
    <motion.div
      initial={{ x: -52, opacity: 0 }}
      animate={inView ? { x: 0, opacity: 1 } : { x: -52, opacity: 0 }}
      transition={{ duration: 0.45, delay: inView ? index * 0.1 : 0, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-1.5"
    >
      <div className="flex items-center justify-between text-xs font-semibold">
        <span className="text-[#334155]">{label}</span>
        <AnimatedRupeeValue value={val} trigger={inView} />
      </div>

      {/* Empty glass-like rounded track */}
      <div className="relative h-5 rounded-full bg-gradient-to-b from-[#E2E8F0]/90 via-[#F8FAFC] to-[#E2E8F0]/75 border border-slate-300/60 shadow-inner overflow-hidden">
        {/* Glossy glass highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-2 top-[2px] h-[4px] rounded-full bg-white/75 z-20"
        />

        {/* Animated rippling colored liquid */}
        <motion.div
          animate={{ width: fillActive ? `${pct}%` : '0%' }}
          transition={{ duration: 1.02, ease: [0.22, 1, 0.36, 1] }}
          className="relative h-full rounded-full overflow-hidden"
          style={{ background: gradient }}
        >
          {/* Surface liquid sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/35 to-transparent"
          />

          {/* SVG rippling wave meniscus along leading top edge */}
          <div className="pointer-events-none absolute -top-[3px] left-0 w-[200%] h-[9px] liquid-wave-strip opacity-70">
            <svg viewBox="0 0 240 12" preserveAspectRatio="none" className="w-full h-full">
              <path
                d="M0 6 Q15 1 30 6 T60 6 T90 6 T120 6 T150 6 T180 6 T210 6 T240 6 L240 12 L0 12 Z"
                fill={waveColor}
              />
            </svg>
          </div>

          {/* Translucent leading-edge meniscus cap */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 inset-y-0 w-2 bg-gradient-to-l from-white/45 to-transparent"
          />

          {/* Drifting micro bubbles (GPU translate3d/opacity only) */}
          <span
            aria-hidden="true"
            className="liquid-bubble absolute left-[18%] bottom-[3px] w-1.5 h-1.5 rounded-full bg-white/70"
            style={{ animationDelay: '0.1s' }}
          />
          <span
            aria-hidden="true"
            className="liquid-bubble absolute left-[48%] bottom-[2px] w-1 h-1 rounded-full bg-white/65"
            style={{ animationDelay: '1.1s' }}
          />
          <span
            aria-hidden="true"
            className="liquid-bubble absolute left-[76%] bottom-[3px] w-1.5 h-1.5 rounded-full bg-white/60"
            style={{ animationDelay: '2.0s' }}
          />
        </motion.div>
      </div>
    </motion.div>
  )
}

// Interactive PTR vs. PTC vs. MRP Bill Decoder Band (Midnight Pine #0B3D3A)
export function BillDecoderBand({ medicines }) {
  const { t } = useLanguage()
  const cardRef = useRef(null)
  const inView = useInView(cardRef, {
    once: false,
    amount: 'some',
    margin: '0px 0px -28% 0px',
  })

  const featured = useMemo(() => medicines.filter((m) => m.status === 'in_stock').slice(0, 5), [medicines])
  const [selectedId, setSelectedId] = useState(featured[2]?.id || featured[0]?.id)
  const med = featured.find((m) => m.id === selectedId) || featured[0]

  if (!med) return null
  const ptrPct = Math.round((med.ptr / med.mrp) * 100)
  const ptcPct = Math.round((med.ptc / med.mrp) * 100)
  const diffMrp = Math.max(0, med.mrp - med.ptc)
  const belowPct = Math.round((diffMrp / med.mrp) * 100)

  const rows = [
    {
      label: t('ptrLabel'),
      val: med.ptr,
      pct: ptrPct,
      gradient: 'linear-gradient(90deg, #2563EB 0%, #3B82F6 58%, #60A5FA 100%)',
      waveColor: 'rgba(191, 219, 254, 0.55)',
    },
    {
      label: t('ptcLabel'),
      val: med.ptc,
      pct: ptcPct,
      gradient: 'linear-gradient(90deg, #0D9488 0%, #14B8A6 58%, #2DD4BF 100%)',
      waveColor: 'rgba(153, 246, 228, 0.55)',
    },
    {
      label: t('mrpLabel'),
      val: med.mrp,
      pct: 100,
      gradient: 'linear-gradient(90deg, #0F172A 0%, #1E293B 58%, #334155 100%)',
      waveColor: 'rgba(148, 163, 184, 0.45)',
    },
  ]

  return (
    <section
      id="bill-decoder"
      className="relative isolate overflow-x-clip bg-[#0B3D3A] text-white py-5 sm:py-12 scroll-mt-[120px]"
      aria-label="PTR vs PTC vs MRP Bill Decoder"
    >
      <DoodleWallpaper color="#99F6E4" opacity={0.10} parallax={20} />

      <div className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2.5 sm:gap-3">
          <div>
            <span className="text-[9.5px] sm:text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#99F6E4]">
              {t('billDecoderEyebrow')}
            </span>
            <h2 className="font-display text-lg sm:text-3xl font-extrabold tracking-tight mt-0.5 sm:mt-1 leading-snug">
              {t('billDecoderTitle')}
            </h2>
          </div>
          <div className="flex flex-wrap gap-1 sm:gap-1.5">
            {featured.map((m) => (
              <motion.button
                key={m.id}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedId(m.id)}
                className={`px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full text-[10.5px] sm:text-xs font-bold transition-colors ${
                  m.id === med.id
                    ? 'bg-[#F97316] text-white shadow-glowCoral'
                    : 'bg-white/12 hover:bg-white/22 text-teal-50 border border-white/15'
                }`}
              >
                {m.brand.split(' ').slice(0, 2).join(' ')}
              </motion.button>
            ))}
          </div>
        </div>

        <div
          ref={cardRef}
          className="rounded-2xl sm:rounded-3xl bg-white text-[#0F172A] p-3.5 sm:p-7 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-center"
        >
          <div className="lg:col-span-5 space-y-1.5 sm:space-y-2">
            <div className="font-mono text-[10px] sm:text-[11px] font-bold text-[#0D9488] uppercase">
              {med.id} • {med.manufacturer}
            </div>
            <h3 className="font-display text-base sm:text-2xl font-extrabold text-[#0F172A]">
              {med.brand}
            </h3>
            <p className="text-xs text-[#475569]">{med.genericSalt} • {med.packSize}</p>
            <div className="pt-2 flex flex-wrap gap-2">
              <span className="px-2.5 py-1 rounded-full bg-[#FDF2F8] border border-[#FBCFE8] text-[#DB2777] text-xs font-mono font-bold">
                ₹{diffMrp.toFixed(2)} ({belowPct}% {t('belowMrp')})
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-xs font-mono font-bold">
                HSN {med.hsn}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {rows.map((row, idx) => (
              <LiquidBarRow
                key={row.label}
                label={row.label}
                val={row.val}
                pct={row.pct}
                gradient={row.gradient}
                waveColor={row.waveColor}
                index={idx}
                inView={inView}
                medId={med.id}
              />
            ))}

            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 flex items-start gap-2 text-[11px] text-[#475569]">
              <Info className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
              <span>{t('billDecoderNote')}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// Side-by-Side Salt-to-Brand Comparator
export function SaltComparatorBand({ medicines, mode, onSelectMedicine }) {
  const { t } = useLanguage()
  const groups = [
    { id: 'paracetamol-650', label: 'Paracetamol 650mg' },
    { id: 'amox-clav-625', label: 'Amox + Clav 625mg' },
    { id: 'panto-dom-sr', label: 'Pantoprazole + Dom' },
    { id: 'telmisartan-40', label: 'Telmisartan 40mg' },
    { id: 'atorvastatin-10', label: 'Atorvastatin 10mg' },
  ]
  const [activeGroup, setActiveGroup] = useState(groups[1].id)
  const matches = useMemo(
    () => medicines.filter((m) => m.saltGroup === activeGroup),
    [medicines, activeGroup]
  )

  return (
    <div id="salt-comparator" className="space-y-4 scroll-mt-[120px]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#0A5C61]">
            {t('saltComparatorEyebrow')}
          </span>
          <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0F172A]">
            {t('saltComparatorTitle')}
          </h2>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {groups.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setActiveGroup(g.id)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                activeGroup === g.id
                  ? 'bg-[#0A5C61] border-[#0A5C61] text-white'
                  : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#0A5C61]'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {matches.map((m) => {
          const st = STATUS_META[m.status]
          const below = m.mrp > 0 ? Math.round(((m.mrp - m.ptc) / m.mrp) * 100) : 0
          return (
            <div key={m.id} className="rounded-2xl bg-white border border-[#E2E8F0] shadow-card p-4 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="font-display font-extrabold text-base text-[#0F172A]">{m.brand}</div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${st.pill}`}>{st.short}</span>
                </div>
                <div className="text-[11px] text-[#475569]">{m.manufacturer} • {m.packSize}</div>
                <div className="text-[10.5px] font-mono text-ink-500">Schedule: {m.schedule} • Batch {m.batchNo}</div>
              </div>
              <div className="pt-2.5 border-t border-ink-100 flex items-center justify-between gap-2 font-mono tnum">
                <div>
                  <div className="text-sm font-extrabold text-[#0F172A]">PTC {formatINR(m.ptc)}</div>
                  <div className="text-[10px] text-ink-400">
                    MRP {formatINR(m.mrp)} {mode === 'hospital' && `• PTR ${formatINR(m.ptr)}`}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectMedicine(m)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#FDF2F8] border border-[#FBCFE8] text-[#DB2777] text-[10.5px] font-bold"
                >
                  {below}% {t('belowMrp')}
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// 3rd Continuous Marquee — Health Concern Reverse Ticker (marquee-right)
export function HealthConcernTicker({ onSelectConcern }) {
  const { t } = useLanguage()
  const items = Array.isArray(t('concernTicker')) ? t('concernTicker') : HEALTH_CONCERN_TICKER
  return (
    <div className="marquee-track bg-[#093C39] text-[#CCFBF1] py-2 overflow-hidden border-y border-white/10">
      <div className="animate-marquee-right items-center gap-8 pr-8 text-xs font-semibold">
        {[...items, ...items].map((txt, i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              onSelectConcern?.('All')
              document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' })
            }}
            className="inline-flex items-center gap-2 hover:text-white whitespace-nowrap"
          >
            <Layers className="w-3 h-3 text-[#FDBA74]" />
            {txt}
          </button>
        ))}
      </div>
    </div>
  )
}
