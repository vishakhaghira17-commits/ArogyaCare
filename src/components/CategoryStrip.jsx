import React, { useRef } from 'react'
import { motion } from 'framer-motion'
import {
  Thermometer,
  ShieldAlert,
  HeartPulse,
  Droplets,
  Flame,
  Wind,
  Bone,
  Sparkles,
  Syringe,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { CATEGORIES, CATEGORY_META, HEALTH_CONCERNS } from '../data/medicines'

const CATEGORY_ICONS = {
  'Fever & Pain': Thermometer,
  Antibiotics: ShieldAlert,
  'Cardiac Care': HeartPulse,
  Diabetes: Droplets,
  'Gastro & Acidity': Flame,
  Respiratory: Wind,
  'Vitamins & Ortho': Bone,
  Dermatology: Sparkles,
  'Surgical / ICU': Syringe,
}

export function CategoryStrip({
  selectedCategory,
  onSelectCategory,
  onSelectConcern,
  medicines,
}) {
  const scrollRef = useRef(null)
  const countsByCategory = medicines.reduce((acc, m) => {
    acc[m.category] = (acc[m.category] || 0) + 1
    return acc
  }, {})

  const scrollBy = (dir) => {
    scrollRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' })
  }

  return (
    <section
      id="categories-strip"
      className="bg-white border-b border-ink-200/80 py-6"
      aria-label="Browse by therapeutic category and health concern"
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        {/* Horizontal Scrollable Categories Carousel */}
        <div className="space-y-3">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[#0F172A] tracking-tight">
                Browse by Therapeutic Category
              </h2>
              <p className="text-xs text-[#475569]">
                Swipe or scroll across 9 clinical departments including Surgical &amp; ICU
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {selectedCategory !== 'All' && (
                <button
                  type="button"
                  onClick={() => onSelectCategory('All')}
                  className="text-xs font-semibold text-[#0B6E69] hover:underline mr-1"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => scrollBy(-1)}
                aria-label="Scroll categories left"
                className="hidden sm:flex w-8 h-8 rounded-full border border-ink-200 bg-white hover:border-[#0B6E69] text-ink-700 hover:text-[#0B6E69] items-center justify-center shadow-sm transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollBy(1)}
                aria-label="Scroll categories right"
                className="hidden sm:flex w-8 h-8 rounded-full border border-ink-200 bg-white hover:border-[#0B6E69] text-ink-700 hover:text-[#0B6E69] items-center justify-center shadow-sm transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={scrollRef}
            className="flex gap-3 overflow-x-auto no-scrollbar pb-1 snap-x snap-mandatory"
          >
            {CATEGORIES.map((cat, idx) => {
              const meta = CATEGORY_META[cat]
              const Icon = CATEGORY_ICONS[cat] || Thermometer
              const active = selectedCategory === cat
              const count = countsByCategory[cat] || 0

              return (
                <motion.button
                  key={cat}
                  type="button"
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.15 }}
                  transition={{ duration: 0.3, delay: idx * 0.03 }}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    onSelectCategory(active ? 'All' : cat)
                    document
                      .getElementById('catalog-section')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }}
                  style={!active ? { backgroundColor: meta.bg } : undefined}
                  className={`group w-[148px] sm:w-[162px] shrink-0 snap-start rounded-2xl p-3.5 text-left border transition-all duration-200 flex flex-col justify-between gap-3 ${
                    active
                      ? 'bg-[#0A5C61] border-[#0A5C61] text-white shadow-cardHover'
                      : 'border-black/5 hover:border-[#0A5C61]/40 shadow-sm hover:shadow-card'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <span
                      className="w-10 h-10 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-105 bg-white shadow-sm"
                      style={{
                        backgroundColor: active ? 'rgba(255,255,255,0.18)' : '#ffffff',
                        color: active ? '#CCFBF1' : meta.color,
                      }}
                    >
                      <Icon className="w-5 h-5" strokeWidth={2.1} />
                    </span>
                    <span
                      className={`text-[10.5px] font-mono font-semibold px-1.5 py-0.5 rounded-md tnum ${
                        active ? 'bg-white/15 text-teal-100' : 'bg-white border border-ink-200 text-ink-600'
                      }`}
                    >
                      {count}
                    </span>
                  </div>
                  <div className="leading-tight">
                    <div
                      className={`text-[12.5px] font-bold tracking-tight ${
                        active ? 'text-white' : 'text-[#0F172A]'
                      }`}
                    >
                      {meta.shortLabel}
                    </div>
                    <div
                      className={`text-[10.5px] mt-0.5 line-clamp-1 ${
                        active ? 'text-teal-100/80' : 'text-[#475569]'
                      }`}
                    >
                      {meta.subtitle}
                    </div>
                  </div>
                </motion.button>
              )
            })}
          </div>
        </div>

        {/* Shop by Health Concern Pills */}
        <div className="pt-4 border-t border-ink-100 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-ink-500 shrink-0">
            Browse by Health Concern:
          </span>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {HEALTH_CONCERNS.map((hc) => (
              <motion.button
                key={hc.id}
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  onSelectConcern?.(hc)
                  document
                    .getElementById('catalog-section')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}
                className="px-3.5 py-1.5 rounded-full bg-[#E6F4F3] hover:bg-[#0B6E69] text-[#074F4B] hover:text-white border border-[#9DD4D0]/80 text-xs font-semibold whitespace-nowrap transition-colors shrink-0"
              >
                {hc.label}
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
