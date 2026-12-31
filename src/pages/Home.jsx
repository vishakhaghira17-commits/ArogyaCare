import React, { useEffect, useMemo, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Search,
  Phone,
  MessageCircle,
  Navigation,
  QrCode,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Stethoscope,
  Bone,
  Leaf,
  Clock,
  ShieldCheck,
  FileCheck2,
  ReceiptIndianRupee,
} from 'lucide-react'
import { ComplianceBento } from '../components/ComplianceBento'
import { PrecisionSeamDivider } from '../components/Header'
import { SplitCommandHero } from '../components/SplitCommandHero'
import { SmartInsightBar } from '../components/SmartInsightBar'
import {
  BillDecoderBand,
  SaltComparatorBand,
  HealthConcernTicker,
} from '../components/ChampionshipBands'
import {
  TopCategoriesGrid,
  DosageConcernsBand,
  CircularsAccordionBar,
} from '../components/HomeShowcaseBands'
import { DepartmentPlatterBand } from '../components/DepartmentPlatter'
import { StoreSpotlight } from '../components/StoreSpotlight'
import { FaqSection } from '../components/FaqSection'
import { MedicineCard } from '../components/MedicineCard'
import { DoodleWallpaper } from '../components/DoodleWallpaper'
import { formatDisplayDate } from '../data/medicines'
import { useLanguage } from '../context/LanguageContext'

export function Home({
  store,
  medicines,
  auditLog = [],
  mode,
  setMode,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
  counterIds,
  onToggleSave,
  onSelectMedicine,
  onOpenQrQuick,
  onInlineActionsVisible,
}) {
  const { lang } = useLanguage()
  const navigate = useNavigate()
  const shelfRef = useRef(null)
  const actionsRowRef = useRef(null)

  useEffect(() => {
    const el = actionsRowRef.current
    if (!el || !onInlineActionsVisible) return
    const io = new IntersectionObserver(
      (entries) => {
        onInlineActionsVisible(Boolean(entries[0]?.isIntersecting))
      },
      { threshold: 0.2 }
    )
    io.observe(el)
    return () => {
      io.disconnect()
      onInlineActionsVisible(false)
    }
  }, [onInlineActionsVisible])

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

  const featuredMedicines = useMemo(
    () => medicines.filter((m) => m.status === 'in_stock').slice(0, 8),
    [medicines]
  )

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    navigate('/categories', {
      state: { search: searchQuery, ts: Date.now() },
    })
  }

  const openCategoryPage = (cat) => {
    setSelectedCategory?.(cat || 'All')
    navigate('/categories', {
      state: { category: cat || 'All', ts: Date.now() },
    })
  }

  const whatsappUrl = `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(
    lang === 'hi'
      ? `नमस्ते ${store.name}, मैं आपकी वेबसाइट पर उपलब्धता जांचकर काउंटर पर (शेड्यूल H/H1 हेतु वैध प्रिस्क्रिप्शन के साथ) पूछताछ हेतु आना चाहता/चाहती हूँ।`
      : `Hello ${store.name}, I checked your weekly verified website stock and would like to inquire about in-store counter availability (bringing a valid prescription for Schedule H/H1 items).`
  )}`

  return (
    <main className="bg-white">
      {/* 1. Calm Above-the-Fold Compliance Verification Strip (Form 20/21, GSTIN, Arvind Mishra photo, UPPC ID, Retail/Hospital toggle, 22/17/3/2 bar) */}
      <ComplianceBento
        store={store}
        counts={counts}
        mode={mode}
        setMode={setMode}
        onOpenQrQuick={onOpenQrQuick}
      />

      {/* Original ArogyaCare precision-medical gradient seam (flush with mint Compliance Strip + subtle ECG notch) */}
      <div className="relative">
        <PrecisionSeamDivider />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-8 h-4 rounded-full bg-[#0A2535] border border-[#2DD4BF]/60 flex items-center justify-center shadow-sm"
        >
          <svg viewBox="0 0 28 12" className="w-5 h-2.5 text-[#2DD4BF]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M1 6h6l2.5-4 3.5 8 2.5-4H27" />
          </svg>
        </div>
      </div>

      {/* 2. Calm Split Hero Banner (subtle top inner shadow blending flush from gradient seam) */}
      <div className="shadow-[inset_0_12px_24px_-12px_rgba(0,0,0,0.45)]">
        <SplitCommandHero
          store={store}
          medicines={medicines}
          mode={mode}
          setMode={setMode}
          onSelectMedicine={onSelectMedicine}
        />
      </div>

      {/* 3. Unified Search, Freshness & Inline 4-Button Action Row (STRICTLY NORMAL FLOW — zero overlap!) */}
      <section className="relative isolate overflow-x-clip bg-[#F8FAFC] border-b border-slate-200 py-8 md:py-10">
        <DoodleWallpaper color="#0D9488" opacity={0.07} parallax={16} />
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 space-y-5">
          {/* Unified White Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 bg-white rounded-2xl border border-slate-200 shadow-sm p-2"
          >
            <div className="flex items-center gap-2.5 flex-1 px-3 py-1.5">
              <Search className="w-4 h-4 text-[#0D9488] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={lang === 'hi' ? 'ब्रांड या साल्ट खोजें…' : 'Search brand or salt...'}
                className="w-full bg-transparent text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#0F5C59] hover:bg-[#0D9488] text-white text-xs sm:text-sm font-bold transition-colors whitespace-nowrap cursor-pointer"
            >
              {lang === 'hi' ? 'दवा खोजें' : 'Find a medicine'}
            </button>
          </form>

          {/* Freshness Bar + Inline 4-Button Action Row */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F5C59]">
                <Clock className="w-3.5 h-3.5 text-[#0D9488]" />
                {lang === 'hi' ? 'स्टॉक अंतिम अपडेट:' : 'Stock last updated:'}
              </span>
              <span className="font-mono font-bold text-[#0F172A] tnum">
                {counts.inStock}/{counts.total} In Stock · {formatDisplayDate(store.lastUpdatedAt)}
              </span>
              <Link
                to="/categories"
                className="inline-flex items-center gap-1 font-bold text-[#0D9488] hover:underline"
              >
                <span>{lang === 'hi' ? 'स्टॉक देखें' : 'View stock'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div ref={actionsRowRef} className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
              <a
                href={`tel:${store.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#0D9488] text-xs font-bold text-[#0F172A] transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#0D9488]" />
                <span>{lang === 'hi' ? 'कॉल डेस्क' : 'Call Desk'}</span>
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#16A34A] text-xs font-bold text-[#0F172A] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#16A34A]" />
                <span>WhatsApp</span>
              </a>
              <Link
                to="/location"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#1D4ED8] text-xs font-bold text-[#0F172A] transition-colors"
              >
                <Navigation className="w-3.5 h-3.5 text-[#1D4ED8]" />
                <span>{lang === 'hi' ? 'रास्ता देखें' : 'Directions'}</span>
              </Link>
              <button
                type="button"
                onClick={onOpenQrQuick}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F5C59] hover:bg-[#0D9488] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>{lang === 'hi' ? 'काउंटर QR' : 'Counter QR'}</span>
              </button>
            </div>
          </div>

          {/* 4. Patient-Safe <SmartInsightBar/> (ZERO revenue/profit figures on public pages!) */}
          <SmartInsightBar
            variant="patient"
            counts={counts}
            store={store}
          />
        </div>
      </section>

      {/* 5. Salt-to-Brand Comparator Card (Clean Teal-to-Cobalt Split Feel) */}
      <section className="relative isolate overflow-x-clip bg-white py-12 md:py-14 border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6">
          <div className="rounded-3xl bg-gradient-to-br from-[#F0FDFA] via-white to-[#EFF6FF] border border-slate-200/80 p-5 sm:p-8 shadow-sm">
            <SaltComparatorBand
              medicines={medicines}
              mode={mode}
              onSelectMedicine={onSelectMedicine}
            />
          </div>
        </div>
      </section>

      {/* 6. 3 Solid Non-Promo Category Poster Cards */}
      <section className="relative isolate overflow-x-clip bg-[#F8FAFC] py-10 md:py-12 border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              title: lang === 'hi' ? 'स्वास्थ्य उपकरण व मॉनिटर' : 'Health Devices & Monitors',
              sub: lang === 'hi' ? 'MRP बनाम PTC काउंटर दरें देखें' : 'View MRP vs. PTC Counter Rates',
              bg: 'bg-[#0F5C59]',
              icon: Stethoscope,
              cat: 'Surgical / ICU',
            },
            {
              title: lang === 'hi' ? 'ऑर्थोपेडिक व सपोर्ट्स' : 'Orthopedics & Supports',
              sub: lang === 'hi' ? 'डेस्क पर उपलब्ध साइज़ जांचें' : 'Check Available Sizes at Desk',
              bg: 'bg-[#1E3A8A]',
              icon: Bone,
              cat: 'Vitamins & Ortho',
            },
            {
              title: lang === 'hi' ? 'आयुर्वेद व दैनिक वेलनेस' : 'Ayurveda & Daily Wellness',
              sub: lang === 'hi' ? 'साप्ताहिक सत्यापित स्टॉक देखें' : 'Browse Weekly Verified Stock',
              bg: 'bg-[#0F172A]',
              icon: Leaf,
              cat: 'Gastro & Acidity',
            },
          ].map((card, idx) => {
            const Icon = card.icon
            return (
              <motion.button
                key={card.title}
                type="button"
                initial={{ opacity: 0.4, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 'some' }}
                transition={{ delay: idx * 0.06, duration: 0.4 }}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => openCategoryPage(card.cat)}
                className={`${card.bg} rounded-2xl text-white p-6 text-left shadow-sm hover:shadow-cardHover flex items-center justify-between gap-4 transition-all cursor-pointer`}
              >
                <div className="space-y-1.5">
                  <div className="font-display text-lg font-extrabold leading-tight">
                    {card.title}
                  </div>
                  <div className="text-xs text-white/80 font-medium">{card.sub}</div>
                </div>
                <span className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6" />
                </span>
              </motion.button>
            )
          })}
        </div>
      </section>

      {/* 7. Calm Moving Categories Strip (50s-65s GPU marquee, zero Play/Pause!) + Concentric Platter + Top Categories + 360° Rings */}
      <HealthConcernTicker onSelectConcern={openCategoryPage} />
      <DepartmentPlatterBand onSelectCategory={openCategoryPage} />
      <TopCategoriesGrid onSelectCategory={openCategoryPage} />
      <DosageConcernsBand
        onSelectForm={() => openCategoryPage('All')}
        onSelectConcern={openCategoryPage}
      />

      {/* 8. Featured Medicines Shelf (3D Flipping <MedicineCard/>) + View All Medicines → */}
      <section className="relative isolate overflow-x-clip bg-white py-12 md:py-16 border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#0D9488]">
                {lang === 'hi' ? 'साप्ताहिक सत्यापित स्टॉक' : 'Weekly Verified Counter Stock'}
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight mt-0.5">
                {lang === 'hi' ? 'प्रमुख उपलब्ध दवाइयाँ' : 'Featured Medicines in Stock'}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Scroll shelf left"
                onClick={() => shelfRef.current?.scrollBy({ left: -320, behavior: 'smooth' })}
                className="w-9 h-9 rounded-full border border-slate-200 hover:border-[#0D9488] text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Scroll shelf right"
                onClick={() => shelfRef.current?.scrollBy({ left: 320, behavior: 'smooth' })}
                className="w-9 h-9 rounded-full border border-slate-200 hover:border-[#0D9488] text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <Link
                to="/categories"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F0FDFA] hover:bg-[#CCFBF1] border border-[#99F6E4] text-[#0F5C59] text-xs font-bold transition-colors"
              >
                <span>{lang === 'hi' ? 'सभी दवाइयाँ देखें' : 'View All Medicines'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="relative">
            <div
              ref={shelfRef}
              className="flex gap-3 sm:gap-4 overflow-x-auto no-scrollbar py-2 pr-8 snap-x"
            >
              {featuredMedicines.map((med, i) => (
                <div key={med.id} className="w-[172px] sm:w-[258px] shrink-0 snap-start">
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
            {/* Subtle right-side fade edge signaling horizontal scroll */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-14 bg-gradient-to-l from-white via-white/80 to-transparent z-10"
            />
          </div>
        </div>
      </section>

      {/* Interactive PTR vs. PTC vs. MRP Bill Decoder (Delayed two-stage liquid wave fill!) */}
      <BillDecoderBand medicines={medicines} />

      {/* 9. Numbered Timeline Walk-In Guide (01 / 02 / 03 teal JetBrains Mono squares + dashed line) */}
      <section className="bg-[#F8FAFC] pt-12 pb-2 border-t border-slate-200">
        <div className="relative max-w-[1360px] mx-auto px-4 sm:px-6">
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-10 left-[12%] right-[12%] border-t-2 border-dashed border-[#0D9488]/30 pointer-events-none"
          />
          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                step: '01',
                title: lang === 'hi' ? 'साप्ताहिक स्टॉक व साल्ट देखें' : 'Check Weekly Verified Stock & Salt Prices',
                sub: lang === 'hi' ? 'आने से पहले MRP/PTC और उपलब्धता जांचें।' : 'Inspect live ERP availability and generic salt rates before visiting.',
              },
              {
                step: '02',
                title: lang === 'hi' ? 'वैध प्रिस्क्रिप्शन साथ लाएँ' : 'Bring Valid Prescription for Sch H / H1',
                sub: lang === 'hi' ? 'शेड्यूल H/H1 दवाओं हेतु मूल पर्ची अनिवार्य है।' : 'Prescription medicines are dispensed strictly in person against valid Rx.',
              },
              {
                step: '03',
                title: lang === 'hi' ? 'काउंटर पर बैच, एक्सपायरी व GST बिल' : 'Verify Batch, Expiry & GST Bill at Counter',
                sub: lang === 'hi' ? 'हज़रतगंज डेस्क पर पारदर्शी प्रिंटेड बिल प्राप्त करें।' : 'Receive printed batch/expiry GST billing directly at Hazratganj Desk 1.',
              },
            ].map((s) => (
              <div
                key={s.step}
                className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col gap-3 shadow-sm hover:border-[#0D9488]/60 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-[#0F5C59] text-[#CCFBF1] font-mono text-sm font-bold flex items-center justify-center shadow-sm shrink-0">
                    {s.step}
                  </span>
                  <h3 className="font-display text-sm font-extrabold text-[#0F172A] leading-snug">
                    {s.title}
                  </h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{s.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <StoreSpotlight store={store} onOpenQrQuick={onOpenQrQuick} />

      {/* FAQs */}
      <FaqSection store={store} />

      {/* Circulars Bar + Know More Accordion */}
      <CircularsAccordionBar store={store} />
    </main>
  )
}
