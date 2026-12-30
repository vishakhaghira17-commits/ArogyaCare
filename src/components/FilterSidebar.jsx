import React, { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Filter, X, Search, RotateCcw } from 'lucide-react'
import { CATEGORIES, MANUFACTURERS } from '../data/medicines'
import { ToggleSquash } from './MotionPrimitives'

const DOSAGE_FORMS = [
  { id: 'blister', label: 'Tablet' },
  { id: 'capsule', label: 'Capsule' },
  { id: 'syrup', label: 'Syrup' },
  { id: 'inhaler', label: 'Inhaler' },
  { id: 'tube', label: 'Cream/Gel' },
  { id: 'pen', label: 'Device/Pen' },
  { id: 'vial', label: 'Vial' },
]

const SALT_PICKS = ['Paracetamol', 'Metformin', 'Atorvastatin', 'Azithromycin', 'Pantoprazole']

export function FilterPanelContent({
  selectedCategories,
  toggleCategory,
  selectedManufacturers,
  toggleManufacturer,
  selectedStatuses,
  toggleStatus,
  inStockOnly,
  setInStockOnly,
  selectedForms,
  toggleForm,
  maxPrice,
  setMaxPrice,
  minSavingsPct,
  setMinSavingsPct,
  searchQuery,
  setSearchQuery,
  medicines,
  onClearAll,
}) {
  const [mfrSearch, setMfrSearch] = useState('')

  const categoryCounts = useMemo(
    () =>
      medicines.reduce((acc, m) => {
        acc[m.category] = (acc[m.category] || 0) + 1
        return acc
      }, {}),
    [medicines]
  )

  const filteredMfrs = useMemo(() => {
    const q = mfrSearch.trim().toLowerCase()
    const base = MANUFACTURERS.slice(0, 10)
    return q ? base.filter((b) => b.toLowerCase().includes(q)) : base
  }, [mfrSearch])

  return (
    <div className="space-y-5 text-xs">
      <div className="flex items-center justify-between pb-2.5 border-b border-[#E2E8F0]">
        <span className="inline-flex items-center gap-1.5 font-display text-sm font-extrabold text-[#0F172A]">
          <Filter className="w-4 h-4 text-[#0D9488]" />
          Filters
        </span>
        <button
          type="button"
          onClick={onClearAll}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#DB2777] hover:underline"
        >
          <RotateCcw className="w-3 h-3" />
          Clear All
        </button>
      </div>

      {/* Availability */}
      <div className="space-y-2.5">
        <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
          Availability
        </div>
        <ToggleSquash
          id="sidebar-in-stock-only"
          checked={inStockOnly}
          onChange={setInStockOnly}
          label="In Stock Only"
          size="sm"
        />
        <div className="space-y-1.5 pt-1">
          {[
            { id: 'in_stock', label: 'In Stock' },
            { id: 'low_stock', label: 'Low Stock' },
            { id: 'out_of_stock', label: 'Out of Stock' },
          ].map((s) => (
            <label key={s.id} className="flex items-center gap-2 cursor-pointer text-[#334155]">
              <input
                type="checkbox"
                checked={selectedStatuses.includes(s.id)}
                onChange={() => toggleStatus(s.id)}
                className="rounded border-ink-300 text-[#0D9488] focus:ring-[#0D9488]"
              />
              <span>{s.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* % Below MRP Counter Savings */}
      <div className="space-y-2 pt-3 border-t border-ink-100">
        <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
          Counter Savings (% below MRP)
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { val: 0, label: 'All' },
            { val: 10, label: '10%+' },
            { val: 15, label: '15%+' },
            { val: 20, label: '20%+' },
          ].map((opt) => (
            <button
              key={opt.val}
              type="button"
              onClick={() => setMinSavingsPct(opt.val)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                minSavingsPct === opt.val
                  ? 'bg-[#DB2777] border-[#DB2777] text-white'
                  : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#DB2777]/50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div className="space-y-2 pt-3 border-t border-ink-100">
        <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
          Categories
        </div>
        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
          {CATEGORIES.map((cat) => (
            <label key={cat} className="flex items-center justify-between gap-2 cursor-pointer text-[#334155]">
              <span className="flex items-center gap-2 min-w-0">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(cat)}
                  onChange={() => toggleCategory(cat)}
                  className="rounded border-ink-300 text-[#0D9488] focus:ring-[#0D9488]"
                />
                <span className="truncate">{cat}</span>
              </span>
              <span className="font-mono text-[10.5px] text-ink-400 tnum">
                {categoryCounts[cat] || 0}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Dosage Form Chips */}
      <div className="space-y-2 pt-3 border-t border-ink-100">
        <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
          Dosage Form
        </div>
        <div className="flex flex-wrap gap-1.5">
          {DOSAGE_FORMS.map((f) => {
            const active = selectedForms.includes(f.id)
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => toggleForm(f.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                  active
                    ? 'bg-[#0A5C61] border-[#0A5C61] text-white'
                    : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#0A5C61]/40'
                }`}
              >
                {f.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Price Range Slider */}
      <div className="space-y-2 pt-3 border-t border-ink-100">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
            Max MRP
          </span>
          <span className="font-mono font-bold text-[#0A5C61] tnum">₹{maxPrice}</span>
        </div>
        <input
          type="range"
          min={50}
          max={2000}
          step={50}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#0D9488] cursor-pointer"
        />
        <div className="flex justify-between text-[10px] font-mono text-ink-400">
          <span>₹50</span>
          <span>₹2,000</span>
        </div>
      </div>

      {/* Manufacturer Multi-Select with Mini Search */}
      <div className="space-y-2 pt-3 border-t border-ink-100">
        <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
          Manufacturer
        </div>
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-ink-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={mfrSearch}
            onChange={(e) => setMfrSearch(e.target.value)}
            placeholder="Find brand house…"
            className="w-full pl-8 pr-2.5 py-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[11.5px] focus:outline-none focus:border-[#0D9488]"
          />
        </div>
        <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
          {filteredMfrs.map((mfr) => (
            <label key={mfr} className="flex items-center gap-2 cursor-pointer text-[#334155]">
              <input
                type="checkbox"
                checked={selectedManufacturers.includes(mfr)}
                onChange={() => toggleManufacturer(mfr)}
                className="rounded border-ink-300 text-[#0D9488] focus:ring-[#0D9488]"
              />
              <span className="truncate">{mfr}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Generic Salt Quick-Picks */}
      <div className="space-y-2 pt-3 border-t border-ink-100">
        <div className="text-[11px] font-bold uppercase tracking-wider text-ink-500">
          Generic Salt Quick-Picks
        </div>
        <div className="flex flex-wrap gap-1.5">
          {SALT_PICKS.map((salt) => {
            const active = searchQuery.toLowerCase() === salt.toLowerCase()
            return (
              <button
                key={salt}
                type="button"
                onClick={() => setSearchQuery(active ? '' : salt)}
                className={`px-2 py-1 rounded-md text-[10.5px] font-semibold border transition-colors ${
                  active
                    ? 'bg-[#2563EB] border-[#2563EB] text-white'
                    : 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1D4ED8] hover:bg-[#DBEAFE]'
                }`}
              >
                {salt}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export function MobileFilterSheet({ isOpen, onClose, children }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center lg:hidden no-print" role="dialog" aria-modal="true">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0F172A]/60 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative w-full max-h-[86vh] rounded-t-3xl bg-white shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="flex justify-center pt-2.5 pb-1 shrink-0">
              <div className="w-10 h-1 rounded-full bg-ink-300" />
            </div>
            <div className="px-5 py-2.5 border-b border-[#E2E8F0] flex items-center justify-between shrink-0">
              <span className="font-display text-sm font-extrabold text-[#0F172A]">Filter Catalog</span>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg border border-ink-200 text-ink-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">{children}</div>
            <div className="p-4 border-t border-[#E2E8F0] bg-[#F8FAFC] shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 rounded-xl bg-[#0D9488] text-white text-xs font-bold"
              >
                Apply Filters
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
