import React, { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Search, LayoutGrid, Table2, Store, Building2, Filter } from 'lucide-react'
import { PageHeaderStrip } from '../components/PageHeaderStrip'
import { MedicineCard } from '../components/MedicineCard'
import { MedicineAuditTable } from '../components/MedicineAuditTable'
import { FilterPanelContent, MobileFilterSheet } from '../components/FilterSidebar'
import { FamilyCareCard } from '../components/FamilyCareCard'
import { ElasticTabGroup, ToggleSquash } from '../components/MotionPrimitives'
import { CATEGORIES } from '../data/medicines'
import { useLanguage } from '../context/LanguageContext'

const QUICK_MFRS = ['All', 'Cipla', 'Sun Pharma', 'Alkem Labs', 'Micro Labs', 'GSK India', "Dr. Reddy's", 'Abbott India', 'Torrent Pharma']

export function CategoriesHub({
  store,
  medicines = [],
  mode = 'retail',
  setMode,
  counterIds,
  onToggleSave,
  onSelectMedicine,
}) {
  const { lang } = useLanguage()
  const { state } = useLocation()

  const [query, setQuery] = useState(state?.search || '')
  const [selectedCategories, setSelectedCategories] = useState(
    state?.category && state.category !== 'All' ? [state.category] : []
  )
  const [selectedManufacturers, setSelectedManufacturers] = useState([])
  const [selectedStatuses, setSelectedStatuses] = useState([])
  const [selectedForms, setSelectedForms] = useState([])
  const [inStockOnly, setInStockOnly] = useState(false)
  const [maxPrice, setMaxPrice] = useState(2000)
  const [minSavingsPct, setMinSavingsPct] = useState(0)
  const [sortBy, setSortBy] = useState('relevance')
  const [viewMode, setViewMode] = useState('cards') // 'cards' | 'audit'
  const [page, setPage] = useState(1)
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)

  useEffect(() => {
    if (state?.category && state.category !== 'All') setSelectedCategories([state.category])
    if (typeof state?.search === 'string') setQuery(state.search)
  }, [state])

  useEffect(() => {
    setPage(1)
  }, [query, selectedCategories, selectedManufacturers, selectedStatuses, selectedForms, inStockOnly, maxPrice, minSavingsPct, sortBy, viewMode])

  const counts = useMemo(
    () =>
      medicines.reduce(
        (acc, m) => {
          acc.total += 1
          if (m.status === 'in_stock') acc.inStock += 1
          else if (m.status === 'low_stock') acc.lowStock += 1
          else acc.outOfStock += 1
          return acc
        },
        { total: 0, inStock: 0, lowStock: 0, outOfStock: 0 }
      ),
    [medicines]
  )

  const toggleItem = (arr, setArr, val) =>
    setArr(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = medicines.filter((m) => {
      const pctBelow = m.mrp > 0 ? Math.round(((m.mrp - m.ptc) / m.mrp) * 100) : 0
      if (inStockOnly && m.status !== 'in_stock') return false
      if (selectedStatuses.length > 0 && !selectedStatuses.includes(m.status)) return false
      if (selectedCategories.length > 0 && !selectedCategories.includes(m.category)) return false
      if (selectedManufacturers.length > 0 && !selectedManufacturers.includes(m.manufacturer)) return false
      if (selectedForms.length > 0 && !selectedForms.includes(m.form)) return false
      if (m.mrp > maxPrice) return false
      if (pctBelow < minSavingsPct) return false
      if (q) {
        const hit =
          m.brand.toLowerCase().includes(q) ||
          m.genericSalt.toLowerCase().includes(q) ||
          m.manufacturer.toLowerCase().includes(q) ||
          m.category.toLowerCase().includes(q) ||
          m.id.toLowerCase().includes(q)
        if (!hit) return false
      }
      return true
    })

    const pct = (m) => (m.mrp > 0 ? (m.mrp - m.ptc) / m.mrp : 0)
    return [...list].sort((a, b) => {
      if (sortBy === 'savings') return pct(b) - pct(a)
      if (sortBy === 'price_asc') return a.mrp - b.mrp
      if (sortBy === 'price_desc') return b.mrp - a.mrp
      if (sortBy === 'name_asc') return a.brand.localeCompare(b.brand)
      const rank = { in_stock: 0, low_stock: 1, out_of_stock: 2 }
      return (rank[a.status] ?? 3) - (rank[b.status] ?? 3)
    })
  }, [medicines, query, inStockOnly, selectedStatuses, selectedCategories, selectedManufacturers, selectedForms, maxPrice, minSavingsPct, sortBy])

  const cardPageSize = 12
  const cardTotalPages = Math.max(1, Math.ceil(filtered.length / cardPageSize))
  const safeCardPage = Math.min(page, cardTotalPages)
  const cardSlice = filtered.slice((safeCardPage - 1) * cardPageSize, safeCardPage * cardPageSize)

  const handleClearAll = () => {
    setQuery('')
    setSelectedCategories([])
    setSelectedManufacturers([])
    setSelectedStatuses([])
    setSelectedForms([])
    setInStockOnly(false)
    setMaxPrice(2000)
    setMinSavingsPct(0)
    setSortBy('relevance')
  }

  const filterContent = (
    <FilterPanelContent
      selectedCategories={selectedCategories}
      toggleCategory={(v) => toggleItem(selectedCategories, setSelectedCategories, v)}
      selectedManufacturers={selectedManufacturers}
      toggleManufacturer={(v) => toggleItem(selectedManufacturers, setSelectedManufacturers, v)}
      selectedStatuses={selectedStatuses}
      toggleStatus={(v) => toggleItem(selectedStatuses, setSelectedStatuses, v)}
      inStockOnly={inStockOnly}
      setInStockOnly={setInStockOnly}
      selectedForms={selectedForms}
      toggleForm={(v) => toggleItem(selectedForms, setSelectedForms, v)}
      maxPrice={maxPrice}
      setMaxPrice={setMaxPrice}
      minSavingsPct={minSavingsPct}
      setMinSavingsPct={setMinSavingsPct}
      searchQuery={query}
      setSearchQuery={setQuery}
      medicines={medicines}
      onClearAll={handleClearAll}
    />
  )

  return (
    <main className="min-h-screen bg-[#F8FAFC]">
      <PageHeaderStrip
        title={lang === 'hi' ? 'सभी दवाइयाँ एक्सप्लोरर' : 'All Medicines Explorer'}
        subtitle={
          lang === 'hi'
            ? '3D फ्लिप कार्ड्स या ड्रग इंस्पेक्टर ऑडिट तालिका में उपलब्धता, साल्ट और मूल्य जांचें।'
            : 'Browse stocked medicines in 3D flip cards or Drug Inspector Audit Table view — supports 5,000+ SKUs smoothly.'
        }
        counts={counts}
        rightSlot={
          setMode && (
            <ElasticTabGroup
              tabs={[
                { id: 'retail', label: 'Retail', icon: Store },
                { id: 'hospital', label: 'Hospital (PTR/PTC)', icon: Building2 },
              ]}
              activeId={mode}
              onChange={setMode}
              pillClassName={mode === 'hospital' ? 'bg-[#DBEAFE] rounded-full' : 'bg-[#CCFBF1] rounded-full'}
              trackClassName="bg-white border border-slate-200 rounded-full p-0.5"
              activeTextClass={mode === 'hospital' ? 'text-[#1D4ED8]' : 'text-[#0F5C59]'}
              inactiveTextClass="text-slate-600"
              tabClassName="px-2.5 py-1 text-[11px] font-bold rounded-full"
            />
          )
        }
      />

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Single-Row Clean Filter Bar */}
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-3.5 flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[190px]">
            <Search className="w-4 h-4 text-[#0D9488] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={lang === 'hi' ? 'ब्रांड, साल्ट या SKU खोजें…' : 'Search brand, salt, or SKU...'}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white text-xs focus:outline-none focus:border-[#0D9488]"
            />
          </div>

          <select
            value={selectedCategories[0] || 'All'}
            onChange={(e) => setSelectedCategories(e.target.value === 'All' ? [] : [e.target.value])}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 focus:outline-none"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-700 focus:outline-none"
          >
            <option value="relevance">Sort: Relevance</option>
            <option value="savings">% Below MRP</option>
            <option value="price_asc">Price: Low–High</option>
            <option value="price_desc">Price: High–Low</option>
            <option value="name_asc">Name A–Z</option>
          </select>

          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xl border border-slate-200 bg-slate-50">
            <ToggleSquash
              checked={inStockOnly}
              onChange={setInStockOnly}
              label="In Stock Only"
            />
          </div>

          <ElasticTabGroup
            tabs={[
              { id: 'cards', label: 'Cards', icon: LayoutGrid },
              { id: 'audit', label: 'Audit Table', icon: Table2 },
            ]}
            activeId={viewMode}
            onChange={setViewMode}
            pillClassName="bg-[#0F5C59] rounded-lg"
            trackClassName="bg-slate-100 border border-slate-200 rounded-xl p-1"
            activeTextClass="text-white"
            inactiveTextClass="text-slate-600"
            tabClassName="px-3 py-1 text-xs font-bold rounded-lg"
          />

          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0D9488] text-white text-xs font-bold"
          >
            <Filter className="w-3.5 h-3.5" /> Filters
          </button>
        </div>

        {/* Horizontal Manufacturer Quick-Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {QUICK_MFRS.map((mfr) => {
            const active =
              (mfr === 'All' && selectedManufacturers.length === 0) ||
              selectedManufacturers.includes(mfr)
            return (
              <button
                key={mfr}
                type="button"
                onClick={() =>
                  setSelectedManufacturers(mfr === 'All' ? [] : [mfr])
                }
                className={`px-3 py-1 rounded-full text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0F5C59] border-[#0F5C59] text-white'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-[#0D9488]'
                }`}
              >
                {mfr}
              </button>
            )
          })}
        </div>

        {/* Main Content: Audit Table (full width) OR Cards (with sticky filter sidebar + FamilyCareCard) */}
        {viewMode === 'audit' ? (
          <MedicineAuditTable
            medicines={filtered}
            mode={mode}
            page={page}
            pageSize={25}
            onPageChange={setPage}
            counterIds={counterIds}
            onToggleSave={onToggleSave}
            onSelectMedicine={onSelectMedicine}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <aside className="hidden lg:block lg:col-span-3 self-start rounded-2xl bg-white border border-slate-200 shadow-sm p-5 lg:sticky lg:top-[116px] lg:max-h-[calc(100vh-136px)] lg:overflow-y-auto">
              {filterContent}
            </aside>

            <div className="lg:col-span-9 space-y-5">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
                {cardSlice.map((med, i) => (
                  <MedicineCard
                    key={med.id}
                    medicine={med}
                    mode={mode}
                    saved={counterIds?.has(med.id)}
                    onToggleSave={onToggleSave}
                    onCheckAvailability={onSelectMedicine}
                    index={i}
                  />
                ))}
              </div>

              {cardTotalPages > 1 && (
                <div className="rounded-2xl bg-white border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-slate-600 tnum">
                    Page <strong>{safeCardPage}</strong> of <strong>{cardTotalPages}</strong> ({filtered.length} SKUs)
                  </span>
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={safeCardPage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="px-3 py-1 rounded-lg border border-slate-200 bg-white font-semibold disabled:opacity-40 cursor-pointer"
                    >
                      Prev
                    </button>
                    <button
                      type="button"
                      disabled={safeCardPage >= cardTotalPages}
                      onClick={() => setPage((p) => Math.min(cardTotalPages, p + 1))}
                      className="px-3 py-1 rounded-lg border border-slate-200 bg-white font-semibold disabled:opacity-40 cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}

              <FamilyCareCard
                store={store}
                onBrowseMomBaby={() => {
                  setSelectedCategories([])
                  setInStockOnly(true)
                }}
              />
            </div>
          </div>
        )}
      </div>

      <MobileFilterSheet isOpen={mobileFilterOpen} onClose={() => setMobileFilterOpen(false)}>
        {filterContent}
      </MobileFilterSheet>
    </main>
  )
}
