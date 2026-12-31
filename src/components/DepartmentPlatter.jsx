import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ShieldCheck,
  HeartPulse,
  Activity,
  Wind,
  Droplets,
  Pill,
  Stethoscope,
  Bandage,
  Sparkles,
  Baby,
  Eye,
  Bone,
  Leaf,
  FlaskConical,
  Thermometer,
  Dumbbell,
  BriefcaseMedical,
  Building2,
  Syringe,
  HeartHandshake,
  Sun,
  ShieldPlus,
  Cross,
  Sparkle,
} from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'

// Ring 1 — Inner Circle (6 Wellness Dishes — each has a UNIQUE visual!)
export const WELLNESS_RING_6 = [
  { label: 'Wellness', group: 'wellness', bg: '#CCFBF1', ring: '#0D9488', img: '/images/hero-pharmacist.jpg', cat: 'Vitamins & Ortho', section: 'self-care' },
  { label: 'Fitness', group: 'wellness', bg: '#FFEDD5', ring: '#14B8A6', img: '/images/cat/fitness.jpg', cat: 'Vitamins & Ortho', section: 'self-care' },
  { label: 'Personal Care', group: 'wellness', bg: '#FCE7F3', ring: '#0D9488', img: '/images/cat/personal-care.jpg', cat: 'Dermatology', section: 'self-care' },
  { label: 'Homeopathy', group: 'wellness', bg: '#EDE9FE', ring: '#0A5C61', img: '/images/cat/homeopathy.jpg', cat: 'All', section: 'catalog-section' },
  { label: 'Mom & Baby', group: 'wellness', bg: '#FFE4E6', ring: '#14B8A6', img: '/images/cat/mom-baby.jpg', cat: 'All', section: 'catalog-section' },
  { label: 'Eye Care', group: 'wellness', bg: '#E0F2FE', ring: '#0284C7', icon: Eye, iconColor: '#0369A1', cat: 'All', section: 'self-care' },
]

// Ring 2 — Middle Circle (6 Chronic Care Dishes — each has a UNIQUE crisp icon/photo!)
export const CHRONIC_RING_6 = [
  { label: 'Cardiac Care', group: 'chronic', bg: '#FFE4E6', ring: '#2563EB', icon: HeartPulse, iconColor: '#BE123C', cat: 'Cardiac Care', section: 'diabetes-cardiac' },
  { label: 'Diabetes', group: 'chronic', bg: '#EDE9FE', ring: '#1D4ED8', icon: Droplets, iconColor: '#6D28D9', cat: 'Diabetes', section: 'diabetes-cardiac' },
  { label: 'Respiratory', group: 'chronic', bg: '#E0F2FE', ring: '#2563EB', icon: Wind, iconColor: '#0369A1', cat: 'Respiratory', section: 'devices-surgical' },
  { label: 'Heart & BP', group: 'chronic', bg: '#DBEAFE', ring: '#1D4ED8', icon: Activity, iconColor: '#1E40AF', cat: 'Cardiac Care', section: 'diabetes-cardiac' },
  { label: 'Antibiotics', group: 'chronic', bg: '#DCFCE7', ring: '#2563EB', icon: Syringe, iconColor: '#15803D', cat: 'Antibiotics', section: 'salt-comparator' },
  { label: 'Ortho Active', group: 'chronic', bg: '#FEF3C7', ring: '#2563EB', icon: Bone, iconColor: '#B45309', cat: 'Vitamins & Ortho', section: 'self-care' },
]

// Ring 3 — Outer Circle (12 All Departments Dishes — zero duplicate photos!)
export const DEPARTMENTS_RING_12 = [
  { label: 'Devices', group: 'departments', bg: '#FCE7F3', ring: '#DB2777', img: '/images/cat/devices.jpg', cat: 'Surgical / ICU', section: 'devices-surgical' },
  { label: 'Surgicals', group: 'departments', bg: '#DBEAFE', ring: '#0284C7', img: '/images/cat/surgicals.jpg', cat: 'Surgical / ICU', section: 'devices-surgical' },
  { label: 'Medicines', group: 'departments', bg: '#FFEDD5', ring: '#F97316', img: '/images/cat/medicines.jpg', cat: 'Fever & Pain', section: 'catalog-section' },
  { label: 'Pain Relief', group: 'departments', bg: '#FEE2E2', ring: '#DC2626', icon: Pill, iconColor: '#B91C1C', cat: 'Fever & Pain', section: 'catalog-section' },
  { label: 'Ayurveda', group: 'departments', bg: '#DCFCE7', ring: '#059669', img: '/images/cat/ayurveda.jpg', cat: 'Gastro & Acidity', section: 'self-care' },
  { label: 'Herbal Oils', group: 'departments', bg: '#D1FAE5', ring: '#047857', icon: Leaf, iconColor: '#065F46', cat: 'Gastro & Acidity', section: 'catalog-section' },
  { label: 'First Aid', group: 'departments', bg: '#E0E7FF', ring: '#4F46E5', icon: BriefcaseMedical, iconColor: '#3730A3', cat: 'Surgical / ICU', section: 'devices-surgical' },
  { label: 'Skin & Derma', group: 'departments', bg: '#FCE7F3', ring: '#BE185D', icon: Sparkles, iconColor: '#9D174D', cat: 'Dermatology', section: 'self-care' },
  { label: 'Drops & Care', group: 'departments', bg: '#F3E8FF', ring: '#7C3AED', icon: FlaskConical, iconColor: '#6B21A8', cat: 'All', section: 'catalog-section' },
  { label: 'Infant Health', group: 'departments', bg: '#FFE4E6', ring: '#E11D48', icon: Baby, iconColor: '#BE123C', cat: 'All', section: 'catalog-section' },
  { label: 'Vital Monitors', group: 'departments', bg: '#CCFBF1', ring: '#0F766E', icon: Thermometer, iconColor: '#115E59', cat: 'Cardiac Care', section: 'devices-surgical' },
  { label: 'Hazratganj Desk', group: 'departments', bg: '#E6FAF7', ring: '#066A63', img: '/storefront-arogyacare.jpg', cat: 'All', route: '/location' },
]

export function ConcentricAllInOnePlate({ activeRing, onPickDish, getLabel }) {
  const [hoveredItem, setHoveredItem] = useState(null)

  const ringOpacity = (group) => {
    if (activeRing === 'All') return 1
    return activeRing.toLowerCase() === group ? 1 : 0.28
  }

  const renderDish = (item, idx, total, radiusPct, counterClass, sizeClass) => {
    const angle = (idx / total) * Math.PI * 2 - Math.PI / 2
    const leftPct = 50 + Math.cos(angle) * radiusPct
    const topPct = 50 + Math.sin(angle) * radiusPct
    const isActive = hoveredItem?.label === item.label

    return (
      <div
        key={`${item.group}-${item.label}`}
        style={{
          left: `${leftPct}%`,
          top: `${topPct}%`,
        }}
        className={`absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto ${isActive ? 'z-40' : 'z-10'}`}
      >
        <div className={counterClass}>
          <motion.button
            type="button"
            whileHover={{ scale: 1.2 }}
            whileTap={{ scale: 0.92 }}
            onMouseEnter={() => setHoveredItem(item)}
            onMouseLeave={() => setHoveredItem(null)}
            onFocus={() => setHoveredItem(item)}
            onBlur={() => setHoveredItem(null)}
            onClick={() => onPickDish(item)}
            style={{ opacity: isActive ? 1 : ringOpacity(item.group) }}
            className="group relative flex flex-col items-center focus:outline-none cursor-pointer transition-opacity duration-200"
          >
            <span
              className={`${sizeClass} rounded-full overflow-hidden shadow-[0_6px_16px_rgba(15,23,42,0.16)] flex items-center justify-center`}
              style={{
                backgroundColor: item.bg,
                border: `1.5px solid ${item.ring}`,
              }}
            >
              {item.icon ? (
                React.createElement(item.icon, {
                  className: 'w-4 h-4 sm:w-7 sm:h-7 md:w-8 md:h-8',
                  style: { color: item.iconColor || item.ring },
                  strokeWidth: 2,
                })
              ) : (
                <img
                  src={item.img}
                  alt={item.label}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              )}
            </span>

            <span className="inline-block mt-0.5 sm:mt-1 px-1 py-[1px] sm:px-1.5 sm:py-0.5 rounded-full bg-white/95 border border-[#E2E8F0] shadow-sm text-[6.5px] sm:text-[9px] md:text-[10px] font-bold text-[#0F172A] group-hover:text-[#0D9488] group-hover:border-[#0D9488] whitespace-nowrap leading-none max-w-[54px] sm:max-w-none truncate">
              {getLabel(item.label)}
            </span>
          </motion.button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-7">
      {/* SINGLE Giant Ceramic Platter Containing ALL 3 Concentric Circles (24 Dishes!) */}
      <div className="relative w-full max-w-[820px] mx-auto aspect-square">
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full shadow-[0_22px_54px_rgba(10,92,97,0.16),inset_0_4px_18px_rgba(255,255,255,0.95)] border-[3px] sm:border-[6px] border-white"
          style={{
            background:
              'radial-gradient(circle at 50% 44%, #FFFFFF 0%, #F8FAFC 34%, #EFF6FF 58%, #E6FAF7 80%, #CCFBF1 100%)',
          }}
        />

        <div aria-hidden="true" className="absolute inset-[5.5%] rounded-full border border-dashed border-[#F97316]/30 pointer-events-none" />
        <div aria-hidden="true" className="absolute inset-[20%] rounded-full border border-dashed border-[#2563EB]/30 pointer-events-none" />
        <div aria-hidden="true" className="absolute inset-[32.5%] rounded-full border border-dashed border-[#0D9488]/35 pointer-events-none" />

        {/* OUTER RING (12 Departments — r = 44.5%, CW) */}
        <div className="absolute inset-0 plate-orbit-outer pointer-events-none">
          <div className="relative w-full h-full pointer-events-none">
            {DEPARTMENTS_RING_12.map((item, i) =>
              renderDish(
                item,
                i,
                DEPARTMENTS_RING_12.length,
                44.5,
                'plate-dish-outer',
                'w-[42px] h-[42px] sm:w-[74px] sm:h-[74px] md:w-[92px] md:h-[92px]'
              )
            )}
          </div>
        </div>

        {/* MIDDLE RING (6 Chronic Care — r = 30%, CCW) */}
        <div className="absolute inset-0 plate-orbit-ccw pointer-events-none">
          <div className="relative w-full h-full pointer-events-none">
            {CHRONIC_RING_6.map((item, i) =>
              renderDish(
                item,
                i,
                CHRONIC_RING_6.length,
                30,
                'plate-dish-ccw',
                'w-[38px] h-[38px] sm:w-[70px] sm:h-[70px] md:w-[86px] md:h-[86px]'
              )
            )}
          </div>
        </div>

        {/* INNER RING (6 Wellness — r = 17.5%, CW) */}
        <div className="absolute inset-0 plate-orbit-cw pointer-events-none">
          <div className="relative w-full h-full pointer-events-none">
            {WELLNESS_RING_6.map((item, i) =>
              renderDish(
                item,
                i,
                WELLNESS_RING_6.length,
                17.5,
                'plate-dish-cw',
                'w-[34px] h-[34px] sm:w-[62px] sm:h-[62px] md:w-[76px] md:h-[76px]'
              )
            )}
          </div>
        </div>

        {/* Center Seal Bowl */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 w-[46px] h-[46px] sm:w-[112px] sm:h-[112px] md:w-[128px] md:h-[128px] rounded-full bg-gradient-to-br from-[#0D9488] via-[#0A5C61] to-[#064E4B] p-1 shadow-[0_10px_24px_rgba(6,78,75,0.32)] border-2 border-white flex items-center justify-center text-center pointer-events-none">
          <div className="w-full h-full rounded-full border border-white/30 flex flex-col items-center justify-center px-1 sm:px-1.5 text-white">
            <ShieldCheck className="w-3 h-3 sm:w-5 sm:h-5 text-[#99F6E4] mb-0.5 shrink-0" />
            <div className="font-display text-[7px] sm:text-[11px] md:text-xs font-extrabold leading-tight line-clamp-2">
              {hoveredItem
                ? getLabel(hoveredItem.label)
                : activeRing === 'All'
                  ? 'All 3 Rings'
                  : activeRing === 'Chronic'
                    ? 'Chronic Care'
                    : activeRing}
            </div>
            <div className="hidden sm:block text-[9px] text-teal-100/90 mt-0.5 font-medium">
              {hoveredItem
                ? 'Click to open section'
                : activeRing === 'Wellness'
                  ? 'Inner Ring • 6 Dishes'
                  : activeRing === 'Chronic'
                    ? 'Middle Ring • 6 Dishes'
                    : activeRing === 'Departments'
                      ? 'Outer Ring • 12 Dishes'
                      : '6 • 6 • 12 Dishes'}
            </div>
          </div>
        </div>
      </div>

      {/* Grouped Clickable Quick-Jump Pills */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 sm:gap-3 max-w-[1100px] mx-auto">
        {[
          { key: 'Wellness', title: 'Wellness Ring (6)', dot: '#0D9488', bg: 'bg-[#F0FDFA] border-[#99F6E4]', items: WELLNESS_RING_6 },
          { key: 'Chronic', title: 'Chronic Care Ring (6)', dot: '#2563EB', bg: 'bg-[#EFF6FF] border-[#BFDBFE]', items: CHRONIC_RING_6 },
          { key: 'Departments', title: 'Departments Ring (12)', dot: '#F97316', bg: 'bg-[#FFF7ED] border-[#FED7AA]', items: DEPARTMENTS_RING_12 },
        ]
          .filter((grp) => activeRing === 'All' || activeRing === grp.key)
          .map((grp) => (
            <div key={grp.title} className={`rounded-xl sm:rounded-2xl border ${grp.bg} p-2.5 sm:p-3.5 space-y-2`}>
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-extrabold text-[#0F172A]">
                <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full" style={{ backgroundColor: grp.dot }} />
                {grp.title}
              </div>
              <div className="flex flex-wrap gap-1 sm:gap-1.5">
                {grp.items.map((item) => (
                  <motion.button
                    key={`chip-${grp.title}-${item.label}`}
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onMouseEnter={() => setHoveredItem(item)}
                    onMouseLeave={() => setHoveredItem(null)}
                    onClick={() => onPickDish(item)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-white border border-[#E2E8F0] hover:border-[#0D9488] hover:text-[#0D9488] text-[10px] sm:text-[11px] font-semibold text-[#0F172A] shadow-sm transition-colors cursor-pointer"
                  >
                    {getLabel(item.label)}
                  </motion.button>
                ))}
              </div>
            </div>
          ))}
      </div>
    </div>
  )
}

/**
 * Self-contained Home band placing the 3-ring Department Platter FIRST before Top Categories.
 */
export function DepartmentPlatterBand({ onSelectCategory }) {
  const { getLabel } = useLanguage()
  const navigate = useNavigate()
  const [activeRing, setActiveRing] = useState('All')

  const handlePickDish = (item) => {
    if (item.route) {
      navigate(item.route)
      return
    }
    onSelectCategory?.(item.cat || 'All')
    const target = item.section || 'catalog-section'
    window.setTimeout(() => {
      document.getElementById(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)
  }

  return (
    <section
      id="department-rings"
      className="relative isolate overflow-x-clip bg-gradient-to-b from-[#F8FAFC] via-[#E6FAF7]/45 to-white py-5 sm:py-11 border-b border-[#E2E8F0] scroll-mt-[118px]"
      aria-label="Concentric department rings"
    >
      <div className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8 space-y-4 sm:space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 sm:gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#DCF7F1] border border-[#99F6E4] text-[#066A63] text-[9.5px] sm:text-[10.5px] font-bold uppercase tracking-wider">
              Interactive Department Platter
            </span>
            <h2 className="font-display text-lg sm:text-3xl font-extrabold text-[#0F172A] tracking-tight leading-snug">
              Wellness, Chronic Care &amp; All Departments
            </h2>
          </div>

          <div className="inline-flex flex-wrap p-0.5 sm:p-1 rounded-full bg-white border border-[#E2E8F0] gap-0.5 sm:gap-1 self-start sm:self-auto shadow-sm">
            {[
              { id: 'All', label: 'All (24)' },
              { id: 'Wellness', label: 'Wellness (6)' },
              { id: 'Chronic', label: 'Chronic Care (6)' },
              { id: 'Departments', label: 'Departments (12)' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveRing(tab.id)}
                className={`relative px-2 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold transition-colors cursor-pointer ${
                  activeRing === tab.id ? 'text-white' : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {activeRing === tab.id && (
                  <motion.span layoutId="home-ring-pill" className="absolute inset-0 rounded-full bg-[#0D9488]" />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        <ConcentricAllInOnePlate
          activeRing={activeRing}
          onPickDish={handlePickDish}
          getLabel={getLabel}
        />
      </div>
    </section>
  )
}
