import React, { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  SearchX,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Filter,
  LayoutGrid,
  Table2,
  ArrowUpDown,
} from 'lucide-react'
import { ComplianceBento } from '../components/ComplianceBento'
import { SplitCommandHero } from '../components/SplitCommandHero'
import {
  CounterRibbonBand,
  VerificationPulseStrip,
  BillDecoderBand,
  SaltComparatorBand,
  HealthConcernTicker,
} from '../components/ChampionshipBands'
import {
  TopCategoriesGrid,
  AlabasterShowcaseBand,
  DosageConcernsBand,
  CircularsAccordionBar,
} from '../components/HomeShowcaseBands'
import { DepartmentPlatterBand } from '../components/DepartmentPlatter'
import { ManufacturerMarquee } from '../components/ManufacturerMarquee'
import { StoreSpotlight } from '../components/StoreSpotlight'
import {
  PriceWatchBand,
  WellnessVideosBand,
  HealthNewsBand,
  InSeasonBand,
  SpecialistSpeakBand,
  SectionHeader,
} from '../components/EditorialSections'
import { FilterPanelContent, MobileFilterSheet } from '../components/FilterSidebar'
import { MedicineCard } from '../components/MedicineCard'
import { MedicineTable } from '../components/MedicineTable'
import { CatalogSkeletonGrid, CatalogSkeletonTable } from '../components/SkeletonLoader'
import { DoodleWallpaper } from '../components/DoodleWallpaper'
import { RollingNumber, ElasticTabGroup } from '../components/MotionPrimitives'
import { FamilyCareCard } from '../components/FamilyCareCard'
import { useLanguage } from '../context/LanguageContext'

function ColoredShelf({ title, subtitle, badge, medicines, mode, counterIds, onToggleSave, onSelectMedicine, containerClass, doodleColor = '#FFFFFF', doodleOpacity = 0.11 }) {
  const scrollRef = useRef(null)
  return (
    <motion.div
      initial={{ opacity: 0.45, y: 26, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: false, amount: 'some' }}
      transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
      className={`relative isolate rounded-xl sm:rounded-2xl ${containerClass} text-white p-3.5 sm:p-6 shadow-card overflow-hidden will-change-transform`}
    >
      <DoodleWallpaper color={doodleColor} opacity={doodleOpacity} parallax={14} />

      {/* Diagonal glass sheen sweep on every scroll-in (desktop + mobile!) */}
      <motion.div
        aria-hidden="true"
        initial={{ x: '-120%' }}
        whileInView={{ x: '150%' }}
        viewport={{ once: false, amount: 'some' }}
        transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/15 to-transparent z-[1]"
      />

      <div className="mb-3 sm:mb-4 relative z-10">
        <SectionHeader
          eyebrow={badge}
          title={title}
          subtitle={subtitle}
          dark
          viewAllTo="/categories"
          onScrollLeft={() => scrollRef.current?.scrollBy({ left: -320, behavior: 'smooth' })}
          onScrollRight={() => scrollRef.current?.scrollBy({ left: 320, behavior: 'smooth' })}
        />
      </div>
      <div ref={scrollRef} className="relative z-10 flex gap-2.5 sm:gap-3.5 overflow-x-auto no-scrollbar pb-1 pt-2 snap-x">
        {medicines.map((med, i) => (
          <div key={med.id} className="w-[164px] sm:w-[258px] shrink-0 snap-start">
            <MedicineCard
              medicine={med}
              mode={mode}
              saved={counterIds.has(med.id)}
              onToggleSave={onToggleSave}
              onCheckAvailability={onSelectMedicine}
              index={i}
            />
          </div>
        ))}
      </div>
    </motion.div>
  )
}

export function Home({
  store,
  medicines,
  auditLog = [],
  mode,
  setMode,
  searchQuery,
  setSearchQuery,
  searchScope = 'all',
  selectedCategory,
  setSelectedCategory,
  quickFilterTrigger,
  counterIds,
  onToggleSave,
  onSelectMedicine,
  onOpenQrQuick,
  onWatchVideo,
  onReadArticle,
}) {
  const { t } = useLanguage()
  const [selectedCategories, setSelectedCategories] = useState([])
  const [selectedManufacturers, setSelectedManufacturers] = useState([])
  const [selectedStatuses, setSelectedStatuses] = useState([])
  const [selectedForms, setSelectedForms] = useState([])
  const [inStockOnly, setInStockOnly] = useState(false)
  const [maxPrice, setMaxPrice] = useState(2000)
  const [minSavingsPct, setMinSavingsPct] = useState(0)
  const [sortBy, setSortBy] = useState('relevance')
  const [viewMode, setViewMode] = useState('grid')
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [isSkeleton, setIsSkeleton] = useState(false)
  const firstRenderRef = useRef(true)

  const pageSize = viewMode === 'grid' ? 8 : 10

  useEffect(() => {
    if (selectedCategory && selectedCategory !== 'All') setSelectedCategories([selectedCategory])
    else if (selectedCategory === 'All') setSelectedCategories([])
  }, [selectedCategory])

  useEffect(() => {
    if (quickFilterTrigger === 'in_stock') setInStockOnly(true)
    else if (quickFilterTrigger === 'savings') {
      setMinSavingsPct(15)
      setSortBy('savings')
    }
  }, [quickFilterTrigger])

  useEffect(() => { setPage(1) }, [selectedCategories, selectedManufacturers, selectedStatuses, selectedForms, inStockOnly, maxPrice, minSavingsPct, searchQuery, sortBy, viewMode])

  useEffect(() => {
    setIsSkeleton(true)
    const t = setTimeout(() => setIsSkeleton(false), firstRenderRef.current ? 520 : 380)
    firstRenderRef.current = false
    return () => clearTimeout(t)
  }, [viewMode, mode, inStockOnly, selectedCategories, selectedManufacturers, selectedStatuses, selectedForms, minSavingsPct, searchQuery, sortBy, page])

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

  const altCountMap = useMemo(() => {
    const groupCounts = medicines.reduce((acc, m) => {
      acc[m.saltGroup] = (acc[m.saltGroup] || 0) + 1
      return acc
    }, {})
    return medicines.reduce((acc, m) => {
      acc[m.id] = Math.max(0, (groupCounts[m.saltGroup] || 1) - 1)
      return acc
    }, {})
  }, [medicines])

  const toggleItem = (arr, setArr, val) =>
    setArr(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val])

  const filteredMedicines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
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
        let hit = false
        if (searchScope === 'brand') hit = m.brand.toLowerCase().includes(q)
        else if (searchScope === 'salt') hit = m.genericSalt.toLowerCase().includes(q)
        else if (searchScope === 'manufacturer') hit = m.manufacturer.toLowerCase().includes(q)
        else {
          hit =
            m.brand.toLowerCase().includes(q) ||
            m.genericSalt.toLowerCase().includes(q) ||
            m.manufacturer.toLowerCase().includes(q) ||
            m.category.toLowerCase().includes(q)
        }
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
  }, [medicines, searchQuery, searchScope, inStockOnly, selectedStatuses, selectedCategories, selectedManufacturers, selectedForms, maxPrice, minSavingsPct, sortBy])

  const totalPages = Math.max(1, Math.ceil(filteredMedicines.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const paginatedMedicines = filteredMedicines.slice((safePage - 1) * pageSize, safePage * pageSize)

  const handleClearAll = () => {
    setSelectedCategories([])
    setSelectedManufacturers([])
    setSelectedStatuses([])
    setSelectedForms([])
    setInStockOnly(false)
    setMaxPrice(2000)
    setMinSavingsPct(0)
    setSearchQuery('')
    setSortBy('relevance')
    setSelectedCategory('All')
  }

  const activeChips = [
    ...selectedCategories.map((v) => ({ label: v, onRemove: () => toggleItem(selectedCategories, setSelectedCategories, v) })),
    ...selectedManufacturers.map((v) => ({ label: v, onRemove: () => toggleItem(selectedManufacturers, setSelectedManufacturers, v) })),
    ...selectedStatuses.map((v) => ({ label: v.replace('_', ' '), onRemove: () => toggleItem(selectedStatuses, setSelectedStatuses, v) })),
    ...selectedForms.map((v) => ({ label: v, onRemove: () => toggleItem(selectedForms, setSelectedForms, v) })),
    ...(inStockOnly ? [{ label: 'In Stock Only', onRemove: () => setInStockOnly(false) }] : []),
    ...(minSavingsPct > 0 ? [{ label: `${minSavingsPct}%+ below MRP`, onRemove: () => setMinSavingsPct(0) }] : []),
  ]

  const essentials = medicines.filter((m) => m.status === 'in_stock').slice(0, 7)
  const selfCare = medicines.filter((m) => ['Dermatology', 'Vitamins & Ortho', 'Gastro & Acidity'].includes(m.category))
  const devicesShelf = medicines.filter((m) => ['Surgical / ICU', 'Respiratory', 'Fever & Pain'].includes(m.category))
  const diabetesCardiac = medicines.filter((m) => ['Diabetes', 'Cardiac Care'].includes(m.category))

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
      searchQuery={searchQuery}
      setSearchQuery={setSearchQuery}
      medicines={medicines}
      onClearAll={handleClearAll}
    />
  )

  return (
    <main>
      {/* 1. Ice Mint #DCF7F1 — 3 Floating Compliance & Pharmacist Boxes (NO startup modal blocking!) */}
      <ComplianceBento
        store={store}
        counts={counts}
        mode={mode}
        setMode={setMode}
        onOpenQrQuick={onOpenQrQuick}
      />

      {/* 2. Deep Navy-Teal — Split Command Hero (Kinetic Banner + Live Quick Stock Checker) */}
      <SplitCommandHero
        store={store}
        medicines={medicines}
        mode={mode}
        setMode={setMode}
        onSelectMedicine={onSelectMedicine}
      />

      {/* 3. Soft Cloud #F2F6FA — 3-Action Bar + Continuous Red Compliance Ribbon + 3 Non-Promo Category Poster Cards */}
      <CounterRibbonBand
        store={store}
        onOpenQrQuick={onOpenQrQuick}
        onSelectCategory={(cat) => setSelectedCategory(cat)}
      />

      {/* 4. Pure White #FFFFFF — 7-Day Verification Pulse + Department Rings FIRST -> Top Categories */}
      <section className="bg-white">
        <VerificationPulseStrip auditLog={auditLog} />
        <DepartmentPlatterBand onSelectCategory={(cat) => setSelectedCategory(cat)} />
        <TopCategoriesGrid onSelectCategory={(cat) => setSelectedCategory(cat)} />
      </section>

      {/* 5. Midnight Pine #0B3D3A — Interactive PTR vs. PTC vs. MRP Bill Decoder */}
      <BillDecoderBand medicines={medicines} />

      {/* 6. Ocean Cobalt Rounded Shelf — Weekly Audit Countdown Shelf */}
      <PriceWatchBand medicines={medicines} onSelectMedicine={onSelectMedicine} />

      {/* 7. Warm Alabaster #F3EFE6 — Salt-to-Brand Comparator + Popular Brands + Forest Sage Shelf */}
      <AlabasterShowcaseBand onSelectManufacturer={(m) => setSelectedManufacturers([m])}>
        <SaltComparatorBand medicines={medicines} mode={mode} onSelectMedicine={onSelectMedicine} />
        <ColoredShelf
          title="Popular Counter Essentials"
          subtitle="Verified in-stock daily medicines ready for walk-in billing"
          badge="Popular Essentials"
          medicines={essentials}
          mode={mode}
          counterIds={counterIds}
          onToggleSave={onToggleSave}
          onSelectMedicine={onSelectMedicine}
          containerClass="band-forest-sage"
        />
      </AlabasterShowcaseBand>

      {/* 8. Soft Blush #FDF2F8 -> Deep Rose #9D174D Shelf: Personal & Self Care */}
      <section id="self-care" className="relative isolate overflow-x-clip bg-[#FDF2F8] py-8 md:py-10 scroll-mt-[118px]">
        <DoodleWallpaper color="#DB2777" opacity={0.11} parallax={16} />
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <ColoredShelf
            title="Personal, Derma & Self Care"
            subtitle="Skin, vitamins, bone health & acidity relief lines"
            badge="Self Care"
            medicines={selfCare}
            mode={mode}
            counterIds={counterIds}
            onToggleSave={onToggleSave}
            onSelectMedicine={onSelectMedicine}
            containerClass="bg-[#9D174D]"
          />
        </div>
      </section>

      {/* 9. Soft Sky #EAF4FE -> Cyan-Blue #0369A1 Shelf: Health Devices & Surgical */}
      <section id="devices-surgical" className="relative isolate overflow-x-clip bg-[#EAF4FE] py-8 md:py-10 scroll-mt-[118px]">
        <DoodleWallpaper color="#0284C7" opacity={0.12} parallax={16} />
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <ColoredShelf
            title="Health Devices, Inhalers & Surgical"
            subtitle="Hospital vials, respiratory inhalers & transparent PTR/PTC rates"
            badge="Devices & Surgical"
            medicines={devicesShelf}
            mode="hospital"
            counterIds={counterIds}
            onToggleSave={onToggleSave}
            onSelectMedicine={onSelectMedicine}
            containerClass="bg-[#0369A1]"
          />
        </div>
      </section>

      {/* 10. Soft Lavender #F3F0FA -> Deep Plum #3B2F63 Shelf: Diabetes & Cardiac Care */}
      <section id="diabetes-cardiac" className="relative isolate overflow-x-clip bg-[#F3F0FA] py-8 md:py-10 scroll-mt-[118px]">
        <DoodleWallpaper color="#6D28D9" opacity={0.12} parallax={16} />
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <ColoredShelf
            title="Diabetes & Cardiac Care"
            subtitle="Chronic therapy essentials including 2°C–8°C cold-chain insulin pens"
            badge="Chronic Care"
            medicines={diabetesCardiac}
            mode="hospital"
            counterIds={counterIds}
            onToggleSave={onToggleSave}
            onSelectMedicine={onSelectMedicine}
            containerClass="band-plum-indigo"
          />
        </div>
      </section>

      {/* 11. Warm Peach-Cream + Amber Doodles: Dosage/Concern Rings, Store Spotlight, Manufacturer Marquee & Reverse Concern Ticker */}
      <DosageConcernsBand onSelectForm={(f) => setSelectedForms([f])} onSelectConcern={(cat) => setSelectedCategory(cat)} />
      <StoreSpotlight store={store} onOpenQrQuick={onOpenQrQuick} />
      <ManufacturerMarquee
        selectedManufacturer={selectedManufacturers[0] || 'All'}
        onSelectManufacturer={(m) => setSelectedManufacturers(m === 'All' ? [] : [m])}
      />
      <HealthConcernTicker onSelectConcern={(cat) => setSelectedCategory(cat)} />

      {/* 12. Cool Slate Gray #E6ECF2 + Clearly Visible Steel-Teal Doodles: Full Catalog + Filters */}
      <section
        id="catalog-section"
        className="relative isolate overflow-x-clip bg-[#E6ECF2] py-9 md:py-12 scroll-mt-[120px]"
        aria-label="Full Medicine Catalog Explorer"
      >
        <DoodleWallpaper color="#0F766E" opacity={0.13} parallax={22} />

        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="rounded-2xl bg-white border border-[#E2E8F0] shadow-card p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#0F172A]">
                {t('catalogHeading')}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#DCF7F1] border border-[#99F6E4] text-[#066A63] text-xs font-bold tnum">
                <RollingNumber value={filteredMedicines.length} /> {t('skus')}
              </span>
              {isSkeleton && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0D9488]">
                  <RefreshCw className="w-3 h-3 animate-spin" /> Syncing…
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0D9488] text-white text-xs font-bold"
              >
                <Filter className="w-3.5 h-3.5" /> {t('filters')} {activeChips.length > 0 && `(${activeChips.length})`}
              </button>

              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#334155]">
                <ArrowUpDown className="w-3.5 h-3.5 text-ink-400" />
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="bg-transparent focus:outline-none">
                  <option value="relevance">Relevance</option>
                  <option value="savings">% Below MRP (High–Low)</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="name_asc">Name A–Z</option>
                </select>
              </label>

              <ElasticTabGroup
                tabs={[
                  { id: 'grid', label: t('grid'), icon: LayoutGrid },
                  { id: 'table', label: t('table'), icon: Table2 },
                ]}
                activeId={viewMode}
                onChange={setViewMode}
                pillClassName="bg-white rounded-lg shadow-sm"
                trackClassName="bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl p-1"
                activeTextClass="text-[#066A63]"
                inactiveTextClass="text-[#475569]"
                tabClassName="px-2.5 py-1 text-xs font-semibold rounded-lg"
              />
            </div>
          </div>

          {activeChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {activeChips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={chip.onRemove}
                  className="px-2.5 py-1 rounded-full bg-white border border-[#99F6E4] text-[#066A63] text-[11px] font-bold shadow-sm"
                >
                  {chip.label} ×
                </button>
              ))}
              <button type="button" onClick={handleClearAll} className="text-[11px] font-bold text-[#DB2777] hover:underline ml-1">
                {t('clearAll')}
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <aside className="hidden lg:block lg:col-span-3 self-start rounded-2xl bg-white border border-[#E2E8F0] shadow-card p-5 lg:sticky lg:top-[128px] lg:max-h-[calc(100vh-148px)] lg:overflow-y-auto">
              {filterContent}
            </aside>

            <div className="lg:col-span-9 space-y-4">
              <AnimatePresence mode="wait">
                {isSkeleton ? (
                  <motion.div key={`skel-${viewMode}-${safePage}`} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    {viewMode === 'grid' ? <CatalogSkeletonGrid count={Math.min(8, paginatedMedicines.length || 8)} /> : <CatalogSkeletonTable rows={6} />}
                  </motion.div>
                ) : filteredMedicines.length === 0 ? (
                  <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-2xl bg-white border border-[#E2E8F0] p-10 text-center space-y-3">
                    <SearchX className="w-8 h-8 text-ink-400 mx-auto" />
                    <h3 className="font-display text-base font-bold text-[#0F172A]">No medicines match</h3>
                    <button type="button" onClick={handleClearAll} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D9488] text-white text-xs font-bold">
                      <RotateCcw className="w-3.5 h-3.5" /> Reset Filters
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key={`data-${viewMode}-${mode}-${safePage}`}
                    initial={{ opacity: 0.72 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.28 }}
                    className="relative space-y-4 overflow-hidden rounded-2xl"
                  >
                    <motion.div
                      key={`wipe-${viewMode}-${mode}-${safePage}-${selectedCategories.join(',')}-${sortBy}`}
                      aria-hidden="true"
                      initial={{ x: '-115%' }}
                      animate={{ x: '125%' }}
                      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                      className="pointer-events-none absolute inset-y-0 w-2/3 z-30 bg-gradient-to-r from-transparent via-white/70 to-transparent -skew-x-12"
                    />
                    {viewMode === 'grid' ? (
                      <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-4">
                        {paginatedMedicines.map((med, idx) => (
                          <MedicineCard
                            key={med.id}
                            medicine={med}
                            mode={mode}
                            saved={counterIds.has(med.id)}
                            onToggleSave={onToggleSave}
                            onCheckAvailability={onSelectMedicine}
                            index={idx}
                          />
                        ))}
                      </div>
                    ) : (
                      <MedicineTable
                        medicines={paginatedMedicines}
                        mode={mode}
                        counterIds={counterIds}
                        onToggleSave={onToggleSave}
                        onCheckAvailability={onSelectMedicine}
                        altCountMap={altCountMap}
                      />
                    )}

                    {totalPages > 1 && (
                      <div className="rounded-2xl bg-white border border-[#E2E8F0] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-[#475569] tnum">Page <strong>{safePage}</strong> of <strong>{totalPages}</strong> ({filteredMedicines.length} SKUs)</span>
                        <div className="inline-flex items-center gap-1.5">
                          <button type="button" disabled={safePage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] bg-white font-semibold disabled:opacity-40 inline-flex items-center gap-1">
                            <ChevronLeft className="w-3.5 h-3.5" /> Prev
                          </button>
                          {Array.from({ length: totalPages }).map((_, i) => (
                            <button key={i} type="button" onClick={() => setPage(i + 1)} className={`w-7 h-7 rounded-lg font-mono font-bold ${safePage === i + 1 ? 'bg-[#0D9488] text-white' : 'border border-[#E2E8F0] bg-white text-[#475569]'}`}>
                              {i + 1}
                            </button>
                          ))}
                          <button type="button" disabled={safePage >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="px-2.5 py-1 rounded-lg border border-[#E2E8F0] bg-white font-semibold disabled:opacity-40 inline-flex items-center gap-1">
                            Next <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Animated Mother & Child Care Card + 3-Step Strip (eliminates blank gap below pagination!) */}
              <FamilyCareCard
                store={store}
                onBrowseMomBaby={() => {
                  setSelectedCategories([])
                  setSelectedStatuses(['in_stock'])
                  document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' })
                }}
              />
            </div>
          </div>
        </div>
      </section>

      <MobileFilterSheet isOpen={mobileFilterOpen} onClose={() => setMobileFilterOpen(false)}>
        {filterContent}
      </MobileFilterSheet>

      {/* 13. Midnight Slate #0F172A — Health & Wellness Videos */}
      <WellnessVideosBand onWatchVideo={onWatchVideo} />

      {/* 14. Crisp White #FFFFFF — Health News & Safety Alerts */}
      <HealthNewsBand onReadArticle={onReadArticle} />

      {/* 15. Butter-Cream #FEF4D8 — In Season Winter Care */}
      <InSeasonBand onReadArticle={onReadArticle} />

      {/* 16. Cool Periwinkle #E6EFFE — Pharmacist & Specialist Speak */}
      <SpecialistSpeakBand onReadArticle={onReadArticle} />

      {/* 17. Circulars Bar + Know More Accordion */}
      <CircularsAccordionBar store={store} />
    </main>
  )
}
