import React, { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutGrid,
  Table2,
  ChevronDown,
  ArrowUpDown,
  Filter,
  RotateCcw,
  Building2,
  Store,
} from 'lucide-react'
import { CATEGORIES } from '../data/medicines'
import { ToggleSquash } from './MotionPrimitives'

export function AvailabilityFilterBar({
  mode,
  setMode,
  availabilityFilter,
  setAvailabilityFilter,
  inStockOnly,
  setInStockOnly,
  selectedCategory,
  setSelectedCategory,
  selectedManufacturer,
  setSelectedManufacturer,
  sortBy,
  setSortBy,
  viewMode,
  setViewMode,
  counts,
  filteredCount,
  hasActiveFilters,
  onClearAll,
}) {
  const [catOpen, setCatOpen] = useState(false)
  const [sortOpen, setSortOpen] = useState(false)
  const catRef = useRef(null)
  const sortRef = useRef(null)

  useEffect(() => {
    const close = (e) => {
      if (catRef.current && !catRef.current.contains(e.target)) setCatOpen(false)
      if (sortRef.current && !sortRef.current.contains(e.target)) setSortOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const tabs = [
    { id: 'all', label: 'All', count: counts.total },
    { id: 'in_stock', label: 'In Stock', count: counts.inStock },
    { id: 'low_stock', label: 'Low Stock', count: counts.lowStock },
    { id: 'out_of_stock', label: 'Out of Stock', count: counts.outOfStock },
  ]

  const sortOptions = [
    { id: 'stock', label: 'Availability First' },
    { id: 'name_asc', label: 'Name (A – Z)' },
    { id: 'price_asc', label: 'MRP: Low to High' },
    { id: 'price_desc', label: 'MRP: High to Low' },
  ]

  const activeSortLabel = sortOptions.find((s) => s.id === sortBy)?.label || 'Sort'

  return (
    <div className="rounded-2xl bg-white border border-ink-200/90 shadow-card p-3 sm:p-4 space-y-3">
      {/* Row 1: Title + Retail/Hospital switcher + View Toggle */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="font-display text-lg sm:text-xl font-extrabold text-ink-900 tracking-tight">
            Medicine Availability Catalog
          </h2>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-ink-100 text-ink-700 text-xs font-semibold tnum">
            {filteredCount} of {counts.total} SKUs
          </span>
          {mode === 'hospital' && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#DBEAFE] border border-[#93C5FD] text-[#1D4ED8] text-[11px] font-bold">
              <Building2 className="w-3 h-3" />
              PTR / PTC, Margin % &amp; Salt View Active
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Compact Mode Switcher (accessible at all viewports) */}
          <div
            className="inline-flex items-center p-1 rounded-xl bg-ink-100 border border-ink-200/80"
            role="group"
            aria-label="Catalog pricing mode"
          >
            {[
              { id: 'retail', label: 'Retail', icon: Store },
              { id: 'hospital', label: 'Hospital (PTR/PTC)', icon: Building2 },
            ].map((item) => {
              const Icon = item.icon
              const active = mode === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className={`relative px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold inline-flex items-center gap-1.5 transition-colors ${
                    active && item.id === 'hospital'
                      ? 'text-[#1D4ED8]'
                      : active
                        ? 'text-[#074F4B]'
                        : 'text-ink-600 hover:text-ink-900'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="catalog-mode-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className={`absolute inset-0 rounded-lg shadow-sm border ${
                        item.id === 'hospital'
                          ? 'bg-[#DBEAFE] border-[#93C5FD]'
                          : 'bg-white border-ink-200/70'
                      }`}
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10 whitespace-nowrap">{item.label}</span>
                </button>
              )
            })}
          </div>

          {/* Grid vs Table View Toggle (Tab Pill Glide) */}
          <div
            className="inline-flex items-center p-1 rounded-xl bg-ink-100 border border-ink-200/80"
            role="group"
            aria-label="Catalog layout view"
          >
            {[
              { id: 'grid', label: 'Grid', icon: LayoutGrid },
              { id: 'table', label: 'Table', icon: Table2 },
            ].map((v) => {
              const Icon = v.icon
              const active = viewMode === v.id
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setViewMode(v.id)}
                  className={`relative px-2.5 py-1.5 rounded-lg text-[11.5px] font-semibold inline-flex items-center gap-1.5 transition-colors ${
                    active ? 'text-ink-900' : 'text-ink-500 hover:text-ink-800'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="catalog-view-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                      className="absolute inset-0 rounded-lg bg-white shadow-sm border border-ink-200/70"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">{v.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Row 2: Availability Tabs + Toggle Squash + Origin-Aware Menus */}
      <div className="pt-3 border-t border-ink-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Availability Filter Tabs (Tab Pill Glide) */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-ink-50 border border-ink-200/70 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const active = availabilityFilter === tab.id && !(inStockOnly && tab.id !== 'in_stock')
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setAvailabilityFilter(tab.id)
                  if (tab.id !== 'in_stock') setInStockOnly(false)
                }}
                className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  active ? 'text-white' : 'text-ink-600 hover:text-ink-900'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="availability-tab-pill"
                    transition={{ type: 'spring', stiffness: 440, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-ink-900 shadow-sm"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
                <span
                  className={`relative z-10 px-1.5 py-0.5 rounded-full text-[10.5px] font-mono tnum leading-none ${
                    active ? 'bg-white/20 text-white' : 'bg-ink-200/70 text-ink-600'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Controls: Toggle Squash + Category Dropdown + Sort Dropdown */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div className="pr-2.5 border-r border-ink-200">
            <ToggleSquash
              id="in-stock-only-switch"
              checked={inStockOnly}
              onChange={(checked) => {
                setInStockOnly(checked)
                if (checked) setAvailabilityFilter('in_stock')
                else if (availabilityFilter === 'in_stock') setAvailabilityFilter('all')
              }}
              label="In Stock Only"
              size="sm"
            />
          </div>

          {/* Origin-Aware Category Dropdown */}
          <div className="relative" ref={catRef}>
            <button
              type="button"
              onClick={() => {
                setCatOpen((o) => !o)
                setSortOpen(false)
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-ink-200 bg-white hover:border-ink-300 text-xs font-semibold text-ink-700 transition-colors"
            >
              <Filter className="w-3.5 h-3.5 text-ink-400" />
              <span className="max-w-[120px] truncate">
                {selectedCategory === 'All' ? 'All Categories' : selectedCategory}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-ink-400 transition-transform ${catOpen ? 'rotate-180' : ''}`}
              />
            </button>
            <AnimatePresence>
              {catOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: -5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -4 }}
                  transition={{ duration: 0.15 }}
                  style={{ transformOrigin: 'top right' }}
                  className="absolute right-0 top-full mt-1.5 w-52 rounded-xl bg-white border border-ink-200 shadow-popover p-1.5 z-30"
                >
                  {['All', ...CATEGORIES].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat)
                        setCatOpen(false)
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                        selectedCategory === cat
                          ? 'bg-brand-50 text-brand-800 font-semibold'
                          : 'text-ink-700 hover:bg-ink-50'
                      }`}
                    >
                      {cat === 'All' ? 'All Categories' : cat}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Origin-Aware Sort Dropdown */}
          <div className="relative" ref={sortRef}>
            <button
              type="button"
              onClick={() => {
                setSortOpen((o) => !o)
                setCatOpen(false)
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-ink-200 bg-white hover:border-ink-300 text-xs font-semibold text-ink-700 transition-colors"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-ink-400" />
              <span>{activeSortLabel}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-ink-400 transition-transform ${sortOpen ? 'rotate-180' : ''}`}
              />
            </button>
            <AnimatePresence>
              {sortOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: -5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -4 }}
                  transition={{ duration: 0.15 }}
                  style={{ transformOrigin: 'top right' }}
                  className="absolute right-0 top-full mt-1.5 w-48 rounded-xl bg-white border border-ink-200 shadow-popover p-1.5 z-30"
                >
                  {sortOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSortBy(opt.id)
                        setSortOpen(false)
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                        sortBy === opt.id
                          ? 'bg-brand-50 text-brand-800 font-semibold'
                          : 'text-ink-700 hover:bg-ink-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Active filter pills row (only if active) */}
      {(selectedCategory !== 'All' || selectedManufacturer !== 'All') && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-medium text-ink-400">Active filters:</span>
          {selectedCategory !== 'All' && (
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-50 border border-brand-200 text-brand-800 text-[11px] font-semibold"
            >
              Category: {selectedCategory} ×
            </button>
          )}
          {selectedManufacturer !== 'All' && (
            <button
              type="button"
              onClick={() => setSelectedManufacturer('All')}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-ink-100 border border-ink-200 text-ink-800 text-[11px] font-semibold"
            >
              Brand House: {selectedManufacturer} ×
            </button>
          )}
        </div>
      )}
    </div>
  )
}
