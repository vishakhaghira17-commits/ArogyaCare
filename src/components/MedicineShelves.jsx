import React, { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { MedicineCard } from './MedicineCard'

const SHELF_TINTS = [
  'from-[#FFEDD5] to-[#FFF7ED]',
  'from-[#E0F2FE] to-[#F0F9FF]',
  'from-[#EDE9FE] to-[#F5F3FF]',
  'from-[#CCFBF1] to-[#F0FDFA]',
]

function ShelfCardSkeleton({ idx }) {
  return (
    <div className="w-[260px] sm:w-[278px] shrink-0 snap-start rounded-2xl bg-white border border-[#E5E7EB] p-3 space-y-3 shadow-sm">
      <div className={`h-[130px] rounded-xl bg-gradient-to-br ${SHELF_TINTS[idx % SHELF_TINTS.length]} p-2.5 flex flex-col justify-between`}>
        <div className="flex justify-between">
          <div className="h-4 w-12 rounded bg-white/80 skeleton-shimmer" />
          <div className="h-4 w-16 rounded-full bg-white/85 skeleton-shimmer" />
        </div>
        <div className="h-14 w-3/4 mx-auto rounded-lg bg-white/65 skeleton-shimmer" />
        <div className="h-3.5 w-16 ml-auto rounded bg-white/80 skeleton-shimmer" />
      </div>
      <div className="space-y-2">
        <div className="h-3 w-20 rounded skeleton-shimmer" />
        <div className="h-4 w-4/5 rounded skeleton-shimmer" />
        <div className="h-8 w-full rounded-lg skeleton-shimmer" />
      </div>
      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-ink-100">
        <div className="h-8 rounded-lg skeleton-shimmer" />
        <div className="h-8 rounded-lg skeleton-shimmer" />
      </div>
    </div>
  )
}

function ShelfRow({
  title,
  subtitle,
  badge,
  badgeTone = 'teal',
  medicines,
  mode,
  counterIds,
  onToggleSave,
  onSelectMedicine,
  altCountMap,
  bandBg = 'bg-white',
  isHandingOff = false,
}) {
  const scrollRef = useRef(null)

  const scrollBy = (dir) => {
    scrollRef.current?.scrollBy({ left: dir * 340, behavior: 'smooth' })
  }

  const badgeClass =
    badgeTone === 'blue'
      ? 'bg-[#DBEAFE] text-[#1D4ED8] border-[#93C5FD]'
      : badgeTone === 'green'
        ? 'bg-[#DCFCE7] text-[#15803D] border-[#86EFAC]'
        : badgeTone === 'amber'
          ? 'bg-[#FEF3C7] text-[#B45309] border-[#FCD34D]'
          : 'bg-[#E6F4F3] text-[#074F4B] border-[#9DD4D0]'

  if (medicines.length === 0) return null

  return (
    <div className={`${bandBg} border-b border-ink-200/80 py-6`}>
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-3.5">
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[#0F172A] tracking-tight">
                {title}
              </h2>
              {badge && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeClass}`}>
                  {badge}
                </span>
              )}
            </div>
            <p className="text-xs text-[#475569] mt-0.5">{subtitle}</p>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              aria-label={`Scroll ${title} left`}
              className="w-8 h-8 rounded-full border border-ink-200 bg-white hover:border-[#0B6E69] text-ink-700 hover:text-[#0B6E69] flex items-center justify-center shadow-sm transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              aria-label={`Scroll ${title} right`}
              className="w-8 h-8 rounded-full border border-ink-200 bg-white hover:border-[#0B6E69] text-ink-700 hover:text-[#0B6E69] flex items-center justify-center shadow-sm transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="flex gap-3.5 overflow-x-auto no-scrollbar pb-2 snap-x snap-mandatory"
        >
          <AnimatePresence mode="wait">
            {isHandingOff ? (
              <motion.div
                key={`shelf-skel-${mode}`}
                initial={{ opacity: 0.4 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="flex gap-3.5"
              >
                {Array.from({ length: Math.min(5, medicines.length) }).map((_, i) => (
                  <ShelfCardSkeleton key={i} idx={i} />
                ))}
              </motion.div>
            ) : (
              <motion.div
                key={`shelf-cards-${mode}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="flex gap-3.5"
              >
                {medicines.map((med, idx) => (
                  <div
                    key={med.id}
                    className="w-[260px] sm:w-[278px] shrink-0 snap-start"
                  >
                    <MedicineCard
                      medicine={med}
                      mode={mode}
                      saved={counterIds.has(med.id)}
                      onToggleSave={onToggleSave}
                      onCheckAvailability={onSelectMedicine}
                      altCount={altCountMap[med.id] || 0}
                      index={idx}
                    />
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

export function MedicineShelves({
  medicines,
  mode,
  counterIds,
  onToggleSave,
  onSelectMedicine,
  altCountMap,
}) {
  const [handingOff, setHandingOff] = useState(false)
  const firstRef = useRef(true)

  useEffect(() => {
    if (firstRef.current) {
      firstRef.current = false
      return
    }
    setHandingOff(true)
    const t = setTimeout(() => setHandingOff(false), 480)
    return () => clearTimeout(t)
  }, [mode])

  const inStockToday = medicines.filter((m) => m.status === 'in_stock').slice(0, 8)
  const diabetesCardiac = medicines.filter(
    (m) => m.category === 'Diabetes' || m.category === 'Cardiac Care'
  )
  const antibioticsPain = medicines.filter(
    (m) => m.category === 'Antibiotics' || m.category === 'Fever & Pain'
  )
  const hospitalSurgical = medicines.filter(
    (m) =>
      m.category === 'Surgical / ICU' ||
      m.category === 'Respiratory' ||
      m.form === 'pen' ||
      m.form === 'vial' ||
      m.saltGroup === 'amox-clav-625'
  )

  return (
    <section aria-label="Curated pharmacy shelves">
      <ShelfRow
        title="Available In Stock Today"
        subtitle="Ready at Hazratganj Billing Desk 1 & 2 right now"
        badge="LIVE COUNTER"
        badgeTone="green"
        medicines={inStockToday}
        mode={mode}
        counterIds={counterIds}
        onToggleSave={onToggleSave}
        onSelectMedicine={onSelectMedicine}
        altCountMap={altCountMap}
        bandBg="bg-clinical-pattern"
        isHandingOff={handingOff}
      />
      <ShelfRow
        title="Diabetes & Cardiac Care"
        subtitle="Chronic therapy essentials including 2–8°C cold-chain insulin pens"
        badge="CHRONIC CARE"
        badgeTone="blue"
        medicines={diabetesCardiac}
        mode={mode}
        counterIds={counterIds}
        onToggleSave={onToggleSave}
        onSelectMedicine={onSelectMedicine}
        altCountMap={altCountMap}
        bandBg="bg-white bg-hex-subtle"
        isHandingOff={handingOff}
      />
      <ShelfRow
        title="Frequently Asked Antibiotics & Pain Relief"
        subtitle="Compare same-salt generic alternatives before stepping up to the counter"
        badge="SAME-SALT MATCH"
        badgeTone="amber"
        medicines={antibioticsPain}
        mode={mode}
        counterIds={counterIds}
        onToggleSave={onToggleSave}
        onSelectMedicine={onSelectMedicine}
        altCountMap={altCountMap}
        bandBg="bg-clinical-pattern"
        isHandingOff={handingOff}
      />
      <ShelfRow
        title="Hospital / Surgical & Transparent PTR/PTC Picks"
        subtitle="ICU vials, inhalers, and high-transparency hospital dispensing lines"
        badge="PTR / PTC READY"
        badgeTone="blue"
        medicines={hospitalSurgical}
        mode="hospital"
        counterIds={counterIds}
        onToggleSave={onToggleSave}
        onSelectMedicine={onSelectMedicine}
        altCountMap={altCountMap}
        bandBg="bg-white bg-hex-subtle"
        isHandingOff={handingOff}
      />
    </section>
  )
}
