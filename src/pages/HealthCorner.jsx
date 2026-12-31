import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronRight,
  ChevronDown,
  Search,
  BookOpen,
  ArrowRight,
  FolderOpen,
  Calendar,
} from 'lucide-react'
import {
  LIBRARY_ARTICLES,
  HEALTH_LIBRARY_CATEGORIES,
  ARCHIVE_YEARS,
} from '../data/editorial'
import { EditorialSkeletonGrid } from '../components/SkeletonLoader'

export function HealthCorner({ onReadArticle }) {
  const [activeTab, setActiveTab] = useState('All')
  const [searchText, setSearchText] = useState('')
  const [selectedYear, setSelectedYear] = useState('All')
  const [catOpen, setCatOpen] = useState(true)
  const [showMoreCats, setShowMoreCats] = useState(false)
  const [archOpen, setArchOpen] = useState(true)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    setIsLoading(true)
    const t = setTimeout(() => setIsLoading(false), 220)
    return () => clearTimeout(t)
  }, [activeTab, selectedYear])

  const tabs = ['All', ...HEALTH_LIBRARY_CATEGORIES]
  const visibleCats = showMoreCats
    ? HEALTH_LIBRARY_CATEGORIES
    : HEALTH_LIBRARY_CATEGORIES.slice(0, 3)

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase()
    return LIBRARY_ARTICLES.filter((a) => {
      if (activeTab !== 'All' && a.category !== activeTab) return false
      if (selectedYear !== 'All' && a.year !== selectedYear) return false
      if (q) {
        const hit =
          a.title.toLowerCase().includes(q) ||
          a.excerpt.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q)
        if (!hit) return false
      }
      return true
    })
  }, [activeTab, selectedYear, searchText])

  return (
    <main className="bg-[#F5F8F8] min-h-screen pb-14">
      {/* Vibrant Gradient Header Band */}
      <div className="bg-gradient-to-r from-[#0A5C61] via-[#0277BD] to-[#6D28D9] text-white">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-3">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-xs text-white/80" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-white font-medium">
              ← Back to Overview
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white font-semibold">Health Library</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-[11px] font-bold mb-2">
                <BookOpen className="w-3.5 h-3.5 text-[#FED7AA]" />
                <span>Educational Only • Zero Bookings or Checkout</span>
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight">
                ArogyaCare Health Library
              </h1>
              <p className="text-sm text-white/85 mt-1 max-w-2xl">
                Plain-language pharmacist articles, UP FSDA safety bulletins, seasonal winter guides, and generic-salt literacy.
              </p>
            </div>
            <div className="font-mono text-xs bg-white/15 backdrop-blur-sm border border-white/20 px-3 py-1.5 rounded-xl shrink-0">
              {filtered.length} articles published
            </div>
          </div>
        </div>
      </div>

      {/* Main Content + Sticky Right Sidebar */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Pill Filter Tabs (Tab Pill Glide) */}
        <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-white border border-ink-200 shadow-sm overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const active = activeTab === tab
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`relative px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  active ? 'text-white' : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="health-corner-tab-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#0A5C61] to-[#2563EB]"
                  />
                )}
                <span className="relative z-10">{tab}</span>
              </button>
            )
          })}
          {selectedYear !== 'All' && (
            <button
              type="button"
              onClick={() => setSelectedYear('All')}
              className="ml-auto px-2.5 py-1 rounded-full bg-[#FDF2F8] border border-[#FBCFE8] text-[#DB2777] text-[11px] font-bold shrink-0"
            >
              Year: {selectedYear} ×
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* 3-Column Article Grid */}
          <div className="lg:col-span-9">
            {isLoading ? (
              <EditorialSkeletonGrid count={6} />
            ) : filtered.length === 0 ? (
              <div className="rounded-2xl bg-white border border-ink-200 p-10 text-center space-y-2">
                <h2 className="font-display text-base font-bold text-[#0F172A]">
                  No articles match this filter
                </h2>
                <p className="text-xs text-[#475569]">
                  Try clearing your search or selecting <strong>All</strong> categories.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('All')
                    setSelectedYear('All')
                    setSearchText('')
                  }}
                  className="mt-2 px-4 py-2 rounded-xl bg-[#0A5C61] text-white text-xs font-bold"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {filtered.map((art, idx) => (
                  <motion.article
                    key={art.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.15 }}
                    transition={{ duration: 0.34, delay: Math.min(idx * 0.04, 0.2) }}
                    whileHover={{ y: -3 }}
                    className="rounded-2xl bg-white border border-ink-200 hover:border-[#0A5C61]/40 shadow-card hover:shadow-cardHover overflow-hidden flex flex-col transition-all"
                  >
                    <div
                      className={`h-32 bg-gradient-to-br ${art.gradient} p-4 flex flex-col justify-between border-b border-ink-100`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white"
                          style={{ backgroundColor: art.accent || '#0A5C61' }}
                        >
                          {art.badge}
                        </span>
                        <span className="font-mono text-[10px] text-[#475569] bg-white/80 px-2 py-0.5 rounded">
                          {art.year}
                        </span>
                      </div>
                      <div className="text-[11px] font-semibold text-[#475569]">
                        {art.category} • {art.readTime}
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <h2 className="font-display text-[14.5px] font-bold text-[#0F172A] leading-snug line-clamp-2">
                          {art.title}
                        </h2>
                        <p className="text-xs text-[#475569] mt-1.5 line-clamp-3 leading-relaxed">
                          {art.excerpt}
                        </p>
                      </div>
                      <div className="pt-2.5 border-t border-ink-100 flex items-center justify-between">
                        <span className="text-[10.5px] font-mono text-ink-400">{art.date}</span>
                        <button
                          type="button"
                          onClick={() => onReadArticle(art)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#2563EB] hover:text-[#DB2777] transition-colors"
                        >
                          <span>Read more</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </div>

          {/* Sticky Right Sidebar */}
          <aside className="lg:col-span-3 space-y-4 lg:sticky lg:top-[132px]">
            {/* Search Posts */}
            <div className="rounded-2xl bg-white border border-ink-200 shadow-card p-4 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
                Search Posts
              </div>
              <div className="relative">
                <Search className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search articles, safety…"
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-ink-200 bg-[#F5F8F8] text-xs focus:outline-none focus:bg-white focus:border-[#0A5C61]"
                />
              </div>
            </div>

            {/* Collapsible Categories Accordion */}
            <div className="rounded-2xl bg-white border border-ink-200 shadow-card overflow-hidden">
              <button
                type="button"
                onClick={() => setCatOpen((o) => !o)}
                className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#0F172A] hover:bg-[#F5F8F8]"
              >
                <span className="inline-flex items-center gap-1.5">
                  <FolderOpen className="w-3.5 h-3.5 text-[#0D9488]" />
                  Categories
                </span>
                <ChevronDown className={`w-4 h-4 transition-transform ${catOpen ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence initial={false}>
                {catOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden border-t border-ink-100"
                  >
                    <div className="p-3 space-y-1">
                      {visibleCats.map((cat) => {
                        const count = LIBRARY_ARTICLES.filter((a) => a.category === cat).length
                        const active = activeTab === cat
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setActiveTab(active ? 'All' : cat)}
                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                              active
                                ? 'bg-[#CCFBF1] text-[#0A5C61] font-bold'
                                : 'text-[#475569] hover:bg-[#F5F8F8]'
                            }`}
                          >
                            <span>{cat}</span>
                            <span className="font-mono text-[10.5px] opacity-75 tnum">{count}</span>
                          </button>
                        )
                      })}
                      <button
                        type="button"
                        onClick={() => setShowMoreCats((m) => !m)}
                        className="w-full text-left px-2.5 py-1 text-[11px] font-bold text-[#2563EB] hover:underline"
                      >
                        {showMoreCats ? '− show less' : `+ ${HEALTH_LIBRARY_CATEGORIES.length - 3} more`}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Collapsible Archives Accordion (2026–2023) */}
            <div className="rounded-2xl bg-white border border-ink-200 shadow-card overflow-hidden">
              <button
                type="button"
                onClick={() => setArchOpen((o) => !o)}
                className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#0F172A] hover:bg-[#F5F8F8]"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#6D28D9]" />
                  Archives
                </span>
                <ChevronDown className={`w-4 h-4 transition-transform ${archOpen ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence initial={false}>
                {archOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden border-t border-ink-100"
                  >
                    <div className="p-3 space-y-1">
                      {ARCHIVE_YEARS.map((yr) => {
                        const count = LIBRARY_ARTICLES.filter((a) => a.year === yr).length
                        const active = selectedYear === yr
                        return (
                          <button
                            key={yr}
                            type="button"
                            onClick={() => setSelectedYear(active ? 'All' : yr)}
                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                              active
                                ? 'bg-[#EDE9FE] text-[#6D28D9] font-bold'
                                : 'text-[#475569] hover:bg-[#F5F8F8]'
                            }`}
                          >
                            <span>{yr}</span>
                            <span className="text-[10.5px] opacity-75 tnum">{count}</span>
                          </button>
                        )
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}
