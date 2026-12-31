import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence, useInView } from 'framer-motion'
import {
  ChevronRight,
  ChevronDown,
  FileText,
  X,
} from 'lucide-react'
import { ElasticTabGroup } from './MotionPrimitives'
import { useLanguage } from '../context/LanguageContext'

function GlossyMiniArt({ type }) {
  if (type === 'eyecare') {
    return (
      <svg viewBox="0 0 160 160" className="w-full h-full">
        <rect width="160" height="160" fill="#F2FBF8" />
        <ellipse cx="80" cy="116" rx="48" ry="11" fill="#0F172A" opacity="0.08" />
        <rect x="34" y="96" width="92" height="22" rx="4" fill="#FFFFFF" stroke="#E2E8F0" />
        <g transform="translate(18 48)">
          <rect x="8" y="14" width="48" height="36" rx="14" fill="#14532D" stroke="#064E3B" strokeWidth="4" />
          <rect x="13" y="19" width="38" height="26" rx="10" fill="#166534" opacity="0.82" />
          <path d="M18 24 L30 24 L20 38 Z" fill="#FFFFFF" opacity="0.28" />
          <rect x="68" y="14" width="48" height="36" rx="14" fill="#14532D" stroke="#064E3B" strokeWidth="4" />
          <rect x="73" y="19" width="38" height="26" rx="10" fill="#166534" opacity="0.82" />
          <path d="M78 24 L90 24 L80 38 Z" fill="#FFFFFF" opacity="0.28" />
          <path d="M56 26 Q62 20 68 26" stroke="#064E3B" strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
      </svg>
    )
  }
  if (type === 'diabetes') {
    return (
      <svg viewBox="0 0 160 160" className="w-full h-full">
        <rect width="160" height="160" fill="#F3F2FF" />
        <ellipse cx="80" cy="128" rx="44" ry="9" fill="#1E293B" opacity="0.1" />
        <rect x="40" y="28" width="58" height="96" rx="16" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
        <rect x="48" y="40" width="42" height="36" rx="6" fill="#DBEAFE" stroke="#93C5FD" strokeWidth="1.5" />
        <text x="69" y="64" textAnchor="middle" fill="#1D4ED8" fontSize="15" fontWeight="800" fontFamily="JetBrains Mono, monospace">108</text>
        <circle cx="69" cy="94" r="9" fill="#2563EB" />
        <circle cx="69" cy="94" r="4" fill="#FFFFFF" />
        <rect x="108" y="54" width="26" height="68" rx="6" fill="#2563EB" />
        <rect x="105" y="46" width="32" height="11" rx="3" fill="#1E293B" />
        <rect x="111" y="72" width="20" height="28" rx="2" fill="#FFFFFF" />
        <line x1="115" y1="81" x2="127" y2="81" stroke="#60A5FA" strokeWidth="2.5" />
        <line x1="115" y1="89" x2="124" y2="89" stroke="#CBD5E1" strokeWidth="2" />
      </svg>
    )
  }
  if (type === 'cardiac') {
    return (
      <svg viewBox="0 0 160 160" className="w-full h-full">
        <rect width="160" height="160" fill="#FFF1F2" />
        <ellipse cx="80" cy="126" rx="40" ry="9" fill="#881337" opacity="0.1" />
        <path d="M80 120 C80 120 30 90 30 56 C30 38 45 26 60 26 C70 26 77 32 80 39 C83 32 90 26 100 26 C115 26 130 38 130 56 C130 90 80 120 80 120 Z" fill="url(#cardiacGrad)" />
        <defs>
          <linearGradient id="cardiacGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FB7185" />
            <stop offset="100%" stopColor="#E11D48" />
          </linearGradient>
        </defs>
        <path d="M40 70 H60 L68 50 L78 88 L88 60 L95 70 H120" stroke="#FFFFFF" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 160 160" className="w-full h-full">
      <rect width="160" height="160" fill="#EFFCF8" />
      <ellipse cx="78" cy="126" rx="46" ry="9" fill="#064E4B" opacity="0.1" />
      <rect x="44" y="42" width="58" height="78" rx="12" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
      <rect x="41" y="28" width="64" height="18" rx="5" fill="#0D9488" />
      <rect x="45" y="64" width="56" height="34" fill="#CCFBF1" />
      <circle cx="73" cy="81" r="10" fill="#0D9488" />
      <path d="M73 76 v10 M68 81 h10" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(96 102) rotate(-18)">
        <rect x="0" y="0" width="32" height="15" rx="7.5" fill="#F59E0B" />
        <ellipse cx="11" cy="5" rx="6" ry="2.5" fill="#FEF3C7" opacity="0.7" />
      </g>
      <g transform="translate(106 116) rotate(12)">
        <rect x="0" y="0" width="28" height="14" rx="7" fill="#F97316" />
        <ellipse cx="10" cy="4.5" rx="5" ry="2.2" fill="#FFEDD5" opacity="0.7" />
      </g>
    </svg>
  )
}

function TileVisual({ item }) {
  if (item.img) {
    return (
      <img
        src={item.img}
        alt={item.label}
        loading="lazy"
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
    )
  }
  return <GlossyMiniArt type={item.art} />
}

const TOP_CATEGORY_SETS = {
  'Top Categories': [
    { id: 'c0', label: 'Medicines', bg: '#FFF0EB', img: '/images/cat/medicines.jpg', cat: 'Fever & Pain' },
    { id: 'c1', label: 'Devices', bg: '#FFF0F3', img: '/images/cat/devices.jpg', cat: 'Surgical / ICU' },
    { id: 'c2', label: 'Personal Care', bg: '#FDF2F6', img: '/images/cat/personal-care.jpg', cat: 'Dermatology' },
    { id: 'c3', label: 'Surgicals', bg: '#F0F7FF', img: '/images/cat/surgicals.jpg', cat: 'Surgical / ICU' },
    { id: 'c4', label: 'Wellness', bg: '#EFFCF8', art: 'wellness', cat: 'Vitamins & Ortho' },
    { id: 'c5', label: 'Fitness', bg: '#FFF6F0', img: '/images/cat/fitness.jpg', cat: 'Vitamins & Ortho' },
    { id: 'c6', label: 'Eye Care', bg: '#F2FBF8', art: 'eyecare', cat: 'All' },
    { id: 'c7', label: 'Homeopathy', bg: '#F9F4F6', img: '/images/cat/homeopathy.jpg', cat: 'All' },
    { id: 'c8', label: 'Treatments', bg: '#F0F9FF', img: '/images/hero-pharmacist.jpg', cat: 'Antibiotics' },
    { id: 'c9', label: 'Ayurveda', bg: '#F2FAF5', img: '/images/cat/ayurveda.jpg', cat: 'Gastro & Acidity' },
    { id: 'c10', label: 'Mom & Baby', bg: '#FFF2F5', img: '/images/cat/mom-baby.jpg', cat: 'All' },
    { id: 'c11', label: 'Diabetes Care', bg: '#F3F2FF', art: 'diabetes', cat: 'Diabetes' },
  ],
  'Chronic Care': [
    { id: 'ch0', label: 'Cardiac', bg: '#FFF1F2', art: 'cardiac', cat: 'Cardiac Care' },
    { id: 'ch1', label: 'Diabetes', bg: '#F3F2FF', art: 'diabetes', cat: 'Diabetes' },
    { id: 'ch2', label: 'Medicines', bg: '#FFF0EB', img: '/images/cat/medicines.jpg', cat: 'Fever & Pain' },
    { id: 'ch3', label: 'Devices', bg: '#FFF0F3', img: '/images/cat/devices.jpg', cat: 'Surgical / ICU' },
    { id: 'ch4', label: 'Surgicals', bg: '#F0F7FF', img: '/images/cat/surgicals.jpg', cat: 'Surgical / ICU' },
    { id: 'ch5', label: 'Ayurveda', bg: '#F2FAF5', img: '/images/cat/ayurveda.jpg', cat: 'Gastro & Acidity' },
  ],
  Wellness: [
    { id: 'w0', label: 'Fitness', bg: '#FFF6F0', img: '/images/cat/fitness.jpg', cat: 'Vitamins & Ortho' },
    { id: 'w1', label: 'Personal Care', bg: '#FDF2F6', img: '/images/cat/personal-care.jpg', cat: 'Dermatology' },
    { id: 'w2', label: 'Wellness', bg: '#EFFCF8', art: 'wellness', cat: 'Vitamins & Ortho' },
    { id: 'w3', label: 'Homeopathy', bg: '#F9F4F6', img: '/images/cat/homeopathy.jpg', cat: 'All' },
    { id: 'w4', label: 'Mom & Baby', bg: '#FFF2F5', img: '/images/cat/mom-baby.jpg', cat: 'All' },
    { id: 'w5', label: 'Eye Care', bg: '#F2FBF8', art: 'eyecare', cat: 'All' },
  ],
}

// Clockwise rectangular perimeter indices for 6x2 grid:
// Top row L->R (0,1,2,3,4,5) -> Bottom row R->L (11,10,9,8,7,6)
const RECT_RING_12 = [0, 1, 2, 3, 4, 5, 11, 10, 9, 8, 7, 6]

export function TopCategoriesGrid({ onSelectCategory }) {
  const { t, getLabel } = useLanguage()
  const [tab, setTab] = useState('Top Categories')
  const [step, setStep] = useState(0)

  const baseItems = TOP_CATEGORY_SETS[tab] || TOP_CATEGORY_SETS['Top Categories']

  // Calm rectangular box-swap conveyor advancing ONE fixed slot clockwise continuously (never pauses on hover!)
  useEffect(() => {
    setStep(0)
  }, [tab])

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((s) => s + 1)
    }, 1800)
    return () => clearInterval(timer)
  }, [tab])

  // Compute which item sits in each fixed grid slot index
  const slotItems = new Array(baseItems.length)
  if (baseItems.length === 12) {
    RECT_RING_12.forEach((slotIdx, ringPos) => {
      const srcRingPos = (ringPos - (step % 12) + 12) % 12
      slotItems[slotIdx] = baseItems[RECT_RING_12[srcRingPos]]
    })
  } else {
    baseItems.forEach((_, idx) => {
      slotItems[idx] = baseItems[(idx - (step % baseItems.length) + baseItems.length) % baseItems.length]
    })
  }

  return (
    <section
      className="relative isolate overflow-x-clip bg-white py-5 md:py-10 border-b border-[#E2E8F0]"
    >
      <div className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <ElasticTabGroup
            tabs={[
              { id: 'Top Categories', label: t('tabTopCategories') },
              { id: 'Chronic Care', label: t('tabChronicCare') },
              { id: 'Wellness', label: t('tabWellness') },
            ]}
            activeId={tab}
            onChange={setTab}
            pillClassName="bg-[#0D9488] rounded-full shadow-sm"
            trackClassName="bg-[#F1F5F9] border border-[#E2E8F0] rounded-full p-1"
            activeTextClass="text-white"
            inactiveTextClass="text-[#475569] hover:text-[#0F172A]"
            tabClassName="px-4 py-1.5 text-xs sm:text-[13px] font-bold rounded-full"
          />

          <Link
            to="/categories"
            className="inline-flex items-center gap-1 text-xs sm:text-[13px] font-bold text-[#0D9488] hover:text-[#064E4B]"
          >
            <span>{t('viewAll')}</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Fixed 6x2 Rectangular Slots — Only the Category Boxes Glide Clockwise Slot-to-Slot! */}
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-5">
          {slotItems.map((item) => (
            <motion.button
              key={item.id}
              layout
              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              type="button"
              whileHover={{ y: -4 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                onSelectCategory?.(item.cat)
                document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' })
              }}
              className="group flex flex-col items-center gap-1.5 sm:gap-2.5 focus:outline-none"
            >
              <div
                className="w-full aspect-square rounded-xl sm:rounded-2xl overflow-hidden border border-black/[0.04] shadow-sm transition-shadow duration-200 group-hover:shadow-cardHover"
                style={{ backgroundColor: item.bg }}
              >
                <TileVisual item={item} />
              </div>
              <span className="text-[10.5px] sm:text-[13px] font-semibold text-[#0F172A] text-center leading-tight group-hover:text-[#0D9488] transition-colors">
                {getLabel(item.label)}
              </span>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  )
}

// Single-DOM Orbital Disc -> 1 Full 360° Revolution -> Smoothly Assembles Into One Horizontal Line!
// Zero AnimatePresence unmounting, zero opacity: 0 traps — guaranteed opacity: 1 at all times.
function OrbitalAssembleRow({ title, list, onPick, getLabel }) {
  const wrapRef = useRef(null)
  const inView = useInView(wrapRef, { once: false, amount: 'some', margin: '0px 0px -10% 0px' })
  const [width, setWidth] = useState(960)
  // anim = { spin: 0..360 (deg), spread: 0..1 (0 = circular disc, 1 = assembled horizontal line) }
  const [anim, setAnim] = useState({ spin: 0, spread: 0 })
  const rafRef = useRef(null)

  useEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const update = () => setWidth(el.clientWidth || 960)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    if (!inView) {
      setAnim({ spin: 0, spread: 0 })
      return
    }

    const start = performance.now()
    const spinDuration = 1150 // Phase 1: 1 complete 360° circular disc rotation
    const assembleDuration = 650 // Phase 2: glide smoothly out into one line

    const easeInOutCubic = (t) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)

    const tick = (now) => {
      const elapsed = now - start
      if (elapsed < spinDuration) {
        const p = Math.min(1, elapsed / spinDuration)
        setAnim({ spin: easeInOutCubic(p) * 360, spread: 0 })
        rafRef.current = requestAnimationFrame(tick)
      } else if (elapsed < spinDuration + assembleDuration) {
        const p = Math.min(1, (elapsed - spinDuration) / assembleDuration)
        setAnim({ spin: 360, spread: easeOutCubic(p) })
        rafRef.current = requestAnimationFrame(tick)
      } else {
        setAnim({ spin: 360, spread: 1 })
      }
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [inView])

  const isMobile = width < 640
  const discRadius = isMobile ? 64 : Math.min(102, Math.max(82, width * 0.082))
  const assembledHeight = isMobile ? 188 : 150
  const stageHeight = (isMobile ? 196 : 256) + (assembledHeight - (isMobile ? 196 : 256)) * anim.spread
  const ringOpacity = Math.max(0, 1 - anim.spread * 1.45)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-lg font-extrabold text-[#0F172A]">{title}</h2>
      </div>

      <div
        ref={wrapRef}
        style={{ height: `${Math.round(stageHeight)}px` }}
        className="relative w-full overflow-visible"
      >
        {/* Dashed circular orbital track visible during the 1 full disc rotation */}
        <div
          aria-hidden="true"
          style={{
            width: `${discRadius * 2}px`,
            height: `${discRadius * 2}px`,
            opacity: ringOpacity,
            transform: `translate(-50%, -50%) scale(${0.92 + ringOpacity * 0.08})`,
          }}
          className="pointer-events-none absolute left-1/2 top-1/2 rounded-full border-2 border-dashed border-[#0D9488]/35"
        />

        {/* All 6 circular items — SAME DOM elements interpolating cleanly from disc -> one line */}
        {list.map((item, i) => {
          const baseAngleRad = (i / list.length) * Math.PI * 2 - Math.PI / 2
          const currentAngleRad = baseAngleRad + (anim.spin * Math.PI) / 180
          const discX = Math.cos(currentAngleRad) * discRadius
          const discY = Math.sin(currentAngleRad) * discRadius

          let targetX = 0
          let targetY = 0
          if (isMobile) {
            const col = i % 3
            const row = Math.floor(i / 3)
            targetX = (col - 1) * (width / 3)
            targetY = (row - 0.5) * 94
          } else {
            targetX = (i - (list.length - 1) / 2) * (width / list.length)
            targetY = 0
          }

          const x = discX + (targetX - discX) * anim.spread
          const y = discY + (targetY - discY) * anim.spread
          const labelOpacity = Math.min(1, Math.max(0.85, 0.85 + anim.spread * 0.15))

          return (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                onPick(item)
                document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' })
              }}
              style={{
                left: '50%',
                top: '50%',
                opacity: 1,
                transform: `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0)`,
                backfaceVisibility: 'visible',
                WebkitBackfaceVisibility: 'visible',
                willChange: 'transform',
              }}
              className="group absolute flex flex-col items-center gap-1.5 focus:outline-none z-10 hover:z-20"
            >
              <span
                className="w-[52px] h-[52px] sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-full bg-white p-0.5 sm:p-1 shadow-sm overflow-hidden transition-transform duration-200 group-hover:scale-110 group-hover:shadow-cardHover"
                style={{
                  border: `2px solid ${item.ring}`,
                  backfaceVisibility: 'visible',
                  WebkitBackfaceVisibility: 'visible',
                }}
              >
                <span className="block w-full h-full rounded-full overflow-hidden">
                  <TileVisual item={item} />
                </span>
              </span>
              <span
                style={{ opacity: labelOpacity }}
                className="text-[9.5px] sm:text-xs font-semibold text-[#0F172A] text-center leading-tight whitespace-nowrap group-hover:text-[#0D9488] transition-colors"
              >
                {getLabel(item.label)}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function DosageConcernsBand({ onSelectForm, onSelectConcern }) {
  const { t, getLabel } = useLanguage()

  const forms = [
    { label: 'Tablets', ring: '#0D9488', img: '/images/cat/medicines.jpg', form: 'blister' },
    { label: 'Devices', ring: '#DB2777', img: '/images/cat/devices.jpg', form: 'pen' },
    { label: 'Drops', ring: '#F97316', img: '/images/cat/homeopathy.jpg', form: 'syrup' },
    { label: 'Skincare', ring: '#2563EB', img: '/images/cat/personal-care.jpg', form: 'tube' },
    { label: 'Herbal Oils', ring: '#6D28D9', img: '/images/cat/ayurveda.jpg', form: 'syrup' },
    { label: 'Surgicals', ring: '#059669', img: '/images/cat/surgicals.jpg', form: 'vial' },
  ]
  const concerns = [
    { label: 'Fever & Cold', ring: '#F97316', img: '/images/cat/medicines.jpg', cat: 'Fever & Pain' },
    { label: 'Heart & BP', ring: '#E11D48', art: 'cardiac', cat: 'Cardiac Care' },
    { label: 'Diabetes', ring: '#6D28D9', art: 'diabetes', cat: 'Diabetes' },
    { label: 'Fitness', ring: '#D97706', img: '/images/cat/fitness.jpg', cat: 'Vitamins & Ortho' },
    { label: 'Mom & Baby', ring: '#0D9488', img: '/images/cat/mom-baby.jpg', cat: 'All' },
    { label: 'Skin Care', ring: '#1D4ED8', img: '/images/cat/personal-care.jpg', cat: 'Dermatology' },
  ]

  return (
    <section
      id="dosage-concerns"
      className="relative isolate overflow-x-clip band-lavender-dots py-9 md:py-11 border-y border-[#E9D5FF]/60 scroll-mt-[120px]"
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-9">
        <OrbitalAssembleRow
          title={t('browseFormCare')}
          list={forms}
          onPick={(item) => onSelectForm?.(item.form)}
          getLabel={getLabel}
        />
        <OrbitalAssembleRow
          title={t('browseHealthConcern')}
          list={concerns}
          onPick={(item) => onSelectConcern?.(item.cat)}
          getLabel={getLabel}
        />
      </div>
    </section>
  )
}

export function DepartmentArcsBand({ onSelectCategory }) {
  const { t } = useLanguage()
  const depts = [
    { title: 'Allopathic Rx', sub: 'Form 20 & 21 licensed stock', img: '/images/cat/medicines.jpg', ring: 'from-[#0A5C61] to-[#0D9488]', cat: 'Antibiotics' },
    { title: 'Ayurveda & Herbal', sub: 'Traditional wellness support', img: '/images/cat/ayurveda.jpg', ring: 'from-[#2D6350] to-[#059669]', cat: 'Vitamins & Ortho' },
    { title: 'Surgical & Devices', sub: 'Hospital vials & care lines', img: '/images/cat/surgicals.jpg', ring: 'from-[#1D4ED8] to-[#0369A1]', cat: 'Surgical / ICU' },
  ]
  return (
    <section className="relative isolate overflow-x-clip bg-[#EDF5FF] py-9 md:py-11 border-b border-[#DBEAFE]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0F172A]">{t('coreDepartments')}</h2>
          <Link to="/categories" className="inline-flex items-center gap-1 text-xs font-bold text-[#0D9488] hover:underline">
            <span>{t('viewAll')}</span><ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {depts.map((d, idx) => (
            <motion.button
              key={d.title}
              type="button"
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: false, amount: 0.15 }}
              transition={{ duration: 0.36, delay: idx * 0.06 }}
              whileHover={{ y: -5 }}
              onClick={() => {
                onSelectCategory?.(d.cat)
                document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' })
              }}
              className="group flex flex-col items-center gap-3 text-center"
            >
              <div className={`w-48 h-48 sm:w-56 sm:h-56 rounded-full bg-gradient-to-br ${d.ring} p-2 shadow-cardHover transition-transform duration-300 group-hover:scale-[1.03]`}>
                <div className="w-full h-full rounded-full overflow-hidden bg-white ring-4 ring-white/80">
                  <img src={d.img} alt={d.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                </div>
              </div>
              <div>
                <div className="font-display text-base font-extrabold text-[#0F172A]">{d.title}</div>
                <div className="text-xs text-[#475569]">{d.sub}</div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  )
}

export function AlabasterShowcaseBand({ onSelectManufacturer, children }) {
  const { t } = useLanguage()
  const brands = [
    { name: 'Sun Pharma', style: 'text-[#EA580C] font-display text-xl font-black tracking-tight', bg: '#FFFFFF' },
    { name: 'Mankind Pharma', label: 'MANKIND', sub: 'PHARMA CARE', style: 'text-white font-display text-xl font-black tracking-wider', bg: '#DC2626', isBold: true },
    { name: 'Cipla', style: 'text-[#0F172A] font-display text-2xl font-light tracking-[0.22em] uppercase', bg: '#FFFFFF' },
    { name: 'Abbott India', label: 'Abbott', style: 'text-[#1D4ED8] font-display text-2xl italic font-extrabold tracking-tight', bg: '#FFFFFF' },
    { name: "Dr. Reddy's", style: 'text-[#6D28D9] font-display text-xl font-extrabold tracking-tight', bg: '#FFFFFF' },
  ]
  const spotlights = [
    { label: `Up to 25% ${t('belowMrp')}`, title: 'Prescription Medicines', img: '/images/cat/medicines.jpg', bg: 'bg-[#2D6350]' },
    { label: `Up to 20% ${t('belowMrp')}`, title: 'Thermal & Care Devices', img: '/images/cat/devices.jpg', bg: 'bg-[#0A5C61]' },
    { label: `Up to 19% ${t('belowMrp')}`, title: 'Surgicals & Gloves', img: '/images/cat/surgicals.jpg', bg: 'bg-[#1F4D3F]' },
    { label: `Up to 18% ${t('belowMrp')}`, title: 'Ayurveda & Oils', img: '/images/cat/ayurveda.jpg', bg: 'bg-[#4C1D95]' },
  ]

  return (
    <section className="relative isolate overflow-x-clip bg-[#F3EFE6] py-9 md:py-11 border-y border-[#E5E0D5]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-4">
          <div className="flex items-end justify-between">
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0F172A]">{t('popularBrands')}</h2>
            <Link to="/categories" className="inline-flex items-center gap-1 text-xs font-bold text-[#0D9488]">
              <span>{t('viewAll')}</span><ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {brands.map((b, i) => (
              <motion.button
                key={b.name}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.15 }}
                transition={{ delay: i * 0.04 }}
                whileHover={{ y: -3 }}
                onClick={() => {
                  onSelectManufacturer?.(b.name)
                  document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' })
                }}
                style={{ backgroundColor: b.bg }}
                className="h-16 sm:h-28 rounded-xl sm:rounded-2xl border border-black/[0.06] shadow-sm hover:shadow-cardHover flex flex-col items-center justify-center px-2 sm:px-3 transition-all"
              >
                <span className={b.style}>{b.label || b.name}</span>
                {b.isBold && (
                  <span className="mt-1 px-2.5 py-0.5 rounded-full bg-[#15803D] text-white text-[9.5px] font-bold tracking-widest uppercase">
                    {b.sub}
                  </span>
                )}
              </motion.button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {spotlights.map((s, i) => (
            <motion.button
              key={s.title}
              type="button"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.15 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -4 }}
              onClick={() => document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' })}
              className="group relative h-44 sm:h-64 rounded-xl sm:rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden shadow-card hover:shadow-cardHover text-left flex flex-col"
            >
              <div className="h-[58%] w-full overflow-hidden bg-[#F8FAFC]">
                <img src={s.img} alt={s.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              </div>
              <div className={`relative -mt-6 flex-1 rounded-t-[38%] ${s.bg} px-5 py-4 flex items-center justify-between text-white`}>
                <div className="leading-tight">
                  <div className="text-[11px] font-semibold text-white/80">{s.title}</div>
                  <div className="font-display font-extrabold text-base mt-0.5">{s.label}</div>
                </div>
                <span className="w-8 h-8 rounded-full bg-white text-[#0F172A] flex items-center justify-center shrink-0">
                  <ChevronRight className="w-4 h-4" />
                </span>
              </div>
            </motion.button>
          ))}
        </div>

        {children}
      </div>
    </section>
  )
}

export function CircularsAccordionBar({ store }) {
  const [modalOpen, setModalOpen] = useState(false)
  const [expanded, setExpanded] = useState(false)

  return (
    <section className="bg-white border-t border-[#E2E8F0] py-6">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#E6FAF7] hover:bg-[#CCFBF1] border border-[#99F6E4] text-[#064E4B] text-xs font-bold transition-colors self-start"
          >
            <FileText className="w-4 h-4 text-[#0D9488]" />
            <span>Manufacturer Price List / DPCO 2013 / UP FSDA Circulars</span>
          </button>

          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F172A] hover:text-[#0D9488]"
          >
            <span>Know More About {store.name}</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
          </button>
        </div>

        <AnimatePresence initial={false}>
          {expanded && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="rounded-2xl bg-[#F5F8F8] border border-[#E2E8F0] p-5 text-xs sm:text-[13px] text-[#475569] leading-relaxed space-y-2">
                <p><strong className="text-[#0F172A]">{store.name}</strong> serves Hazratganj and Civil Hospital patients in Lucknow with Form 20 ({store.form20Number}) &amp; Form 21 ({store.form21Number}) licensed dispensing and weekly ERP-synced stock visibility.</p>
                <p>Strictly an informational counter-transparency portal under UP FSDA Circular <span className="font-mono">{store.fsdaOrderRef}</span>.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print" role="dialog" aria-modal="true">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setModalOpen(false)} className="absolute inset-0 bg-[#0F172A]/60 backdrop-blur-[2px]" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative w-full max-w-[480px] rounded-2xl bg-white p-5 shadow-popover border border-[#E2E8F0] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-extrabold text-[#0F172A]">Regulatory Circulars Summary</h3>
                <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg border border-ink-200"><X className="w-4 h-4" /></button>
              </div>
              <div className="space-y-2 text-xs text-[#475569]">
                <div className="rounded-xl bg-[#E6FAF7] p-3 border border-[#99F6E4]">
                  <div className="font-bold text-[#064E4B]">UP FSDA Circular {store.fsdaOrderRef}</div>
                  <div className="mt-0.5">Public Form 20/21 display, duty pharmacist UPPC ID, weekly ERP timestamp, and strict non-e-commerce mode.</div>
                </div>
                <div className="rounded-xl bg-[#EFF6FF] p-3 border border-[#BFDBFE]">
                  <div className="font-bold text-[#1D4ED8]">DPCO, 2013 &amp; NPPA Reference</div>
                  <div className="mt-0.5">All consumer prices (PTC) are shown alongside statutory MRP and wholesale PTR for full audit clarity.</div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  )
}
