import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion'
import {
  Search,
  MapPin,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  ShieldCheck,
  X,
  Menu,
  UserCircle2,
  LayoutDashboard,
  Building2,
  Navigation,
  Loader2,
} from 'lucide-react'
import { STATUS_META, formatINR } from '../data/medicines'
import { useLanguage } from '../context/LanguageContext'
import { LanguageToggle } from './LanguageUI'
import {
  STORE_COORDS,
  haversineKm,
  reverseGeocode,
  lookupIndianPin,
} from '../utils/geo'

export function Header({
  store,
  mode,
  userLocation,
  setUserLocation,
  searchQuery,
  setSearchQuery,
  searchScope = 'all',
  setSearchScope,
  medicines,
  counterCount,
  onOpenCounterList,
  onSelectMedicine,
  onQuickCategory,
  onQuickFilter,
  onNotify,
}) {
  const { t, lang } = useLanguage()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  const [searchFocused, setSearchFocused] = useState(false)
  const [searchHovered, setSearchHovered] = useState(false)
  const [locOpen, setLocOpen] = useState(false)
  const [pinInput, setPinInput] = useState(userLocation?.pincode || '226001')
  const [gpsLoading, setGpsLoading] = useState(false)
  const [gpsMsg, setGpsMsg] = useState('')
  const [adminOpen, setAdminOpen] = useState(false)
  const [activeFlyout, setActiveFlyout] = useState(null) // 'medicine' | 'devices' | 'wellness' | null
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)

  const searchInputRef = useRef(null)
  const locRef = useRef(null)
  const adminRef = useRef(null)
  const navBarRef = useRef(null)

  const { scrollYProgress } = useScroll()
  const progressScale = useSpring(scrollYProgress, { stiffness: 240, damping: 32, restDelta: 0.001 })

  useEffect(() => {
    const close = (e) => {
      if (locRef.current && !locRef.current.contains(e.target)) setLocOpen(false)
      if (adminRef.current && !adminRef.current.contains(e.target)) setAdminOpen(false)
      if (navBarRef.current && !navBarRef.current.contains(e.target)) setActiveFlyout(null)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const quickResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return []
    return medicines
      .filter((m) => {
        if (searchScope === 'brand') return m.brand.toLowerCase().includes(q)
        if (searchScope === 'salt') return m.genericSalt.toLowerCase().includes(q)
        if (searchScope === 'manufacturer') return m.manufacturer.toLowerCase().includes(q)
        return (
          m.brand.toLowerCase().includes(q) ||
          m.genericSalt.toLowerCase().includes(q) ||
          m.manufacturer.toLowerCase().includes(q) ||
          m.category.toLowerCase().includes(q)
        )
      })
      .slice(0, 6)
  }, [searchQuery, searchScope, medicines])

  const jumpToAnchor = (id) => {
    setActiveFlyout(null)
    if (pathname !== '/') {
      navigate('/')
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 160)
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    }
  }

  // Real browser GPS geolocation + Nominatim reverse geocoding
  const handleDetectGps = () => {
    setGpsMsg('')
    if (!window.isSecureContext) {
      setGpsMsg('GPS requires HTTPS or localhost. Enter a 6-digit PIN below instead.')
      return
    }
    if (!navigator.geolocation) {
      setGpsMsg('Geolocation is not supported by this browser.')
      return
    }
    setGpsLoading(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude, accuracy } = pos.coords
        const geo = await reverseGeocode(latitude, longitude, lang)
        const nextLoc = {
          label: geo.label,
          city: geo.city,
          pincode: geo.pincode,
          lat: latitude,
          lon: longitude,
          accuracyMeters: Math.round(accuracy),
          isExactGps: true,
        }
        setUserLocation(nextLoc)
        setPinInput(geo.pincode !== '—' ? geo.pincode : '226001')
        setGpsLoading(false)
        setGpsMsg(`Exact GPS updated (±${Math.round(accuracy)} m).`)
        onNotify?.(`Distance updated from ${geo.label}.`)
      },
      (err) => {
        setGpsLoading(false)
        if (err.code === 1) setGpsMsg('Location permission denied. Enable in browser settings or enter PIN.')
        else if (err.code === 3) setGpsMsg('GPS request timed out. Enter your 6-digit PIN below.')
        else setGpsMsg('Unable to detect GPS in this view. Try entering a PIN code.')
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    )
  }

  const handlePinLookup = async () => {
    const clean = pinInput.replace(/\D/g, '').slice(0, 6)
    if (clean.length !== 6) {
      setGpsMsg('Please enter a valid 6-digit Indian PIN code.')
      return
    }
    setGpsLoading(true)
    setGpsMsg('')
    const found = await lookupIndianPin(clean)
    setUserLocation(found)
    setGpsLoading(false)
    setGpsMsg(`Set to ${found.label}, ${found.city} (${found.pincode}).`)
  }

  const distanceKm = userLocation
    ? haversineKm(userLocation.lat, userLocation.lon, STORE_COORDS.lat, STORE_COORDS.lon)
    : 0.3

  const isExpanded = searchFocused || searchHovered || searchQuery.trim().length > 0

  return (
    <header className="sticky top-0 z-40 no-print">
      {/* Slim Single-Line Top Bar */}
      <div className="bg-[#093C39] text-teal-50/95">
        <div className="max-w-[1400px] mx-auto px-3 sm:px-6 h-6 sm:h-7 flex items-center justify-center text-[9.5px] sm:text-[11px] font-medium truncate">
          <span className="inline-flex items-center gap-1.5 truncate">
            <ShieldCheck className="w-3 h-3 text-[#4ADE80] shrink-0" />
            <span className="truncate">{t('topBar')}</span>
          </span>
        </div>
      </div>

      {/* Row 1 — Bright Teal (#0D9488, ~64px) */}
      <div className="bg-[#0D9488] text-white shadow-sm relative">
        <div className="max-w-[1400px] mx-auto px-3 sm:px-6 h-[52px] sm:h-[62px] flex items-center justify-between gap-2 sm:gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0 group">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white flex items-center justify-center shadow-sm transition-transform group-hover:scale-105">
              <svg viewBox="0 0 28 28" className="w-5 h-5" fill="none" aria-hidden="true">
                <path d="M11.5 5h5v6.5H23v5h-6.5V23h-5v-6.5H5v-5h6.5V5z" fill="#0D9488" />
                <circle cx="20.5" cy="7.5" r="2.6" fill="#F97316" />
              </svg>
            </div>
            <span className="font-display font-extrabold text-[15px] sm:text-[17px] tracking-tight text-white">
              ArogyaCare
              <span className="hidden sm:inline font-semibold text-teal-100"> Pharmacy</span>
            </span>
          </Link>

          {/* Plain Location Pin (opens Real GPS / PIN popover) */}
          <div className="relative hidden md:block shrink-0" ref={locRef}>
            <button
              type="button"
              onClick={() => setLocOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 text-white/95 hover:text-white text-[12.5px] font-medium py-1"
            >
              <MapPin className="w-4 h-4 text-[#CCFBF1]" />
              <span className="max-w-[140px] truncate">
                {userLocation?.label || 'Lucknow'}, <span className="font-mono text-xs">{userLocation?.pincode || '226001'}</span>
              </span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${locOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
              {locOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: -6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -4 }}
                  transition={{ duration: 0.16 }}
                  style={{ transformOrigin: 'top left' }}
                  className="absolute left-0 top-full mt-2 w-80 rounded-2xl bg-white text-[#0F172A] border border-[#E2E8F0] shadow-popover p-4 z-50 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xs font-extrabold text-[#0F172A]">
                      Store Distance Checker
                    </span>
                    <span className="font-mono text-[10.5px] font-bold text-[#0D9488] bg-[#E6FAF7] px-2 py-0.5 rounded-full">
                      {distanceKm} km away
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={gpsLoading}
                    onClick={handleDetectGps}
                    className="w-full py-2 px-3 rounded-xl bg-[#0D9488] hover:bg-[#066A63] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                  >
                    {gpsLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
                    <span>{t('detectLocation')}</span>
                  </button>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                      placeholder={t('pinPlaceholder')}
                      className="flex-1 px-3 py-1.5 rounded-xl border border-[#E2E8F0] font-mono text-xs focus:outline-none focus:border-[#0D9488]"
                    />
                    <button
                      type="button"
                      onClick={handlePinLookup}
                      className="px-3 py-1.5 rounded-xl bg-[#0F172A] text-white text-xs font-bold"
                    >
                      Set
                    </button>
                  </div>

                  {gpsMsg && <div className="text-[11px] text-[#0A5C61] font-medium">{gpsMsg}</div>}
                  <div className="text-[10.5px] text-[#475569] border-t border-ink-100 pt-2">
                    Used strictly for distance &amp; directions to Hazratganj store — not delivery.
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Compact-to-Expanding White Pill Search Bar (Desktop) */}
          <div
            className="hidden md:flex flex-1 justify-center min-w-0 relative"
            onMouseEnter={() => setSearchHovered(true)}
            onMouseLeave={() => setSearchHovered(false)}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault()
                setSearchFocused(false)
                jumpToAnchor('catalog-section')
              }}
              className="relative flex justify-center w-full"
            >
              <motion.div
                onClick={() => {
                  setSearchFocused(true)
                  setTimeout(() => searchInputRef.current?.focus(), 60)
                }}
                animate={{
                  width: isExpanded ? '100%' : 244,
                  maxWidth: isExpanded ? 500 : 244,
                }}
                transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                className="relative flex items-center h-9 sm:h-10 rounded-full bg-white text-[#0F172A] px-3.5 shadow-sm cursor-text"
              >
                <Search className="w-4 h-4 text-[#0D9488] shrink-0 mr-2" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 220)}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="w-full bg-transparent text-[12.5px] text-[#0F172A] placeholder:text-ink-400 focus:outline-none min-w-0"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onMouseDown={(e) => { e.preventDefault(); setSearchQuery('') }}
                    className="p-1 text-ink-400 hover:text-ink-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </motion.div>

              <AnimatePresence>
                {searchFocused && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.98 }}
                    style={{ transformOrigin: 'top center' }}
                    className="absolute top-full mt-2 w-full max-w-[500px] rounded-2xl bg-white text-[#0F172A] border border-[#E2E8F0] shadow-popover overflow-hidden z-50"
                  >
                    <div className="px-3 py-2 bg-[#F8FAFC] border-b border-ink-100 flex flex-wrap gap-1.5">
                      {[
                        { id: 'brand', label: 'Brand' },
                        { id: 'salt', label: 'Generic Salt' },
                        { id: 'manufacturer', label: 'Manufacturer' },
                      ].map((chip) => (
                        <button
                          key={chip.id}
                          type="button"
                          onMouseDown={(e) => { e.preventDefault(); setSearchScope?.(chip.id) }}
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                            searchScope === chip.id
                              ? 'bg-[#0D9488] border-[#0D9488] text-white'
                              : 'bg-white border-[#E2E8F0] text-[#475569]'
                          }`}
                        >
                          {chip.label}
                        </button>
                      ))}
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault()
                          setSearchFocused(false)
                          onQuickFilter?.('in_stock')
                          jumpToAnchor('catalog-section')
                        }}
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#DCFCE7] text-[#15803D]"
                      >
                        In Stock Only
                      </button>
                    </div>

                    {searchQuery.trim().length > 0 && quickResults.length > 0 ? (
                      <div className="divide-y divide-ink-100 max-h-64 overflow-y-auto">
                        {quickResults.map((med) => (
                          <button
                            key={med.id}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault()
                              setSearchFocused(false)
                              onSelectMedicine(med)
                            }}
                            className="w-full px-3.5 py-2 flex items-center justify-between gap-2 hover:bg-[#E6FAF7] text-left"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold truncate">{med.brand}</div>
                              <div className="text-[10.5px] text-ink-500 truncate">{med.genericSalt}</div>
                            </div>
                            <span className={`px-2 py-0.5 rounded-full text-[9.5px] font-bold border ${STATUS_META[med.status].pill}`}>
                              {STATUS_META[med.status].short}
                            </span>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="px-3.5 py-2.5 flex flex-wrap gap-1.5 text-[11px]">
                        {['Dolo-650', 'Pan-D', 'Augmentin', 'Telma', 'Storvas'].map((term) => (
                          <button
                            key={term}
                            type="button"
                            onMouseDown={(e) => { e.preventDefault(); setSearchQuery(term) }}
                            className="px-2 py-0.5 rounded-md bg-ink-100 hover:bg-[#CCFBF1] font-medium"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </div>

          {/* Right cluster */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <LanguageToggle className="hidden sm:inline-flex" />

            <button
              type="button"
              onClick={() => setMobileSearchOpen((s) => !s)}
              aria-label="Search"
              className="md:hidden w-8 h-8 rounded-full bg-white/15 flex items-center justify-center"
            >
              <Search className="w-4 h-4 text-white" />
            </button>

            <button
              type="button"
              onClick={onOpenCounterList}
              className="relative inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full hover:bg-white/15 transition-colors"
              aria-label={t('visitList')}
            >
              <ClipboardList className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden xl:inline text-xs font-bold">{t('visitList')}</span>
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#F97316] text-white text-[10px] font-bold flex items-center justify-center tnum">
                {counterCount}
              </span>
            </button>

            <div className="relative hidden md:block" ref={adminRef}>
              <button
                type="button"
                onClick={() => setAdminOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full hover:bg-white/15 text-xs font-bold"
              >
                <UserCircle2 className="w-4 h-4" />
                <span className="hidden lg:inline">{t('accountAdmin')}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-80" />
              </button>
              <AnimatePresence>
                {adminOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94, y: -6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -4 }}
                    style={{ transformOrigin: 'top right' }}
                    className="absolute right-0 top-full mt-2 w-56 rounded-2xl bg-white text-[#0F172A] border border-[#E2E8F0] shadow-popover p-2 z-50"
                  >
                    <Link to="/admin" onClick={() => setAdminOpen(false)} className="flex items-start gap-2.5 px-3 py-2 rounded-xl hover:bg-[#E6FAF7]">
                      <LayoutDashboard className="w-4 h-4 text-[#0D9488] mt-0.5" />
                      <div>
                        <div className="text-xs font-bold">{t('adminDashboard')}</div>
                        <div className="text-[10px] text-ink-500">ERP CSV &amp; QR Poster</div>
                      </div>
                    </Link>
                    <Link to="/super-admin" onClick={() => setAdminOpen(false)} className="flex items-start gap-2.5 px-3 py-2 rounded-xl hover:bg-[#EFF6FF]">
                      <Building2 className="w-4 h-4 text-[#2563EB] mt-0.5" />
                      <div>
                        <div className="text-xs font-bold">{t('superAdmin')}</div>
                        <div className="text-[10px] text-ink-500">Multi-tenant monitor</div>
                      </div>
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Menu"
              className="md:hidden w-8 h-8 rounded-full bg-white/15 flex items-center justify-center"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileSearchOpen && (
            <motion.form
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              onSubmit={(e) => {
                e.preventDefault()
                setMobileSearchOpen(false)
                jumpToAnchor('catalog-section')
              }}
              className="md:hidden overflow-hidden bg-[#066A63] px-3 pb-2.5"
            >
              <div className="flex items-center rounded-full bg-white px-3 h-9 text-[#0F172A]">
                <Search className="w-4 h-4 text-[#0D9488] mr-2 shrink-0" />
                <input
                  autoFocus
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('searchPlaceholder')}
                  className="w-full bg-transparent text-xs focus:outline-none"
                />
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      {/* Row 2 — Deep Teal (#066A63, ~44px) Cascading Flyouts (Desktop Only) */}
      <div className="hidden md:block bg-[#066A63] text-white/95 relative shadow-sm" ref={navBarRef}>
        <nav className="max-w-[1400px] mx-auto px-6 h-[44px] flex items-center gap-7 lg:gap-9 text-[13px] font-medium">
          <Link to="/categories" className="h-[44px] inline-flex items-center hover:text-white">
            {t('navAllCategories')}
          </Link>

          {/* Cascading Dropdown Helper */}
          {[
            {
              key: 'medicine',
              label: t('navMedicine'),
              items: [
                { label: 'Check Stock & Availability', action: () => jumpToAnchor('catalog-section') },
                { label: 'All Medicines (22 SKUs)', action: () => jumpToAnchor('catalog-section') },
                { label: 'By Health Issues', action: () => jumpToAnchor('dosage-concerns') },
                { label: 'By Schedule (Rx / OTC)', action: () => jumpToAnchor('catalog-section') },
              ],
            },
            {
              key: 'devices',
              label: t('navDevices'),
              items: [
                { label: 'Blood Glucose Monitors', action: () => { onQuickCategory?.('Diabetes'); jumpToAnchor('catalog-section') } },
                { label: 'BP & Heart Monitors', action: () => { onQuickCategory?.('Cardiac Care'); jumpToAnchor('catalog-section') } },
                { label: 'Surgical & ICU Vials', action: () => { onQuickCategory?.('Surgical / ICU'); jumpToAnchor('catalog-section') } },
              ],
            },
            {
              key: 'wellness',
              label: t('navWellness'),
              items: [
                { label: 'Ayurveda & Herbal', action: () => { onQuickCategory?.('Gastro & Acidity'); jumpToAnchor('catalog-section') } },
                { label: 'Personal Care', sub: ['Skin Care', 'Hair Care', 'Oral Care'], action: () => { onQuickCategory?.('Dermatology'); jumpToAnchor('catalog-section') } },
                { label: 'Vitamins & Nutrition', action: () => { onQuickCategory?.('Vitamins & Ortho'); jumpToAnchor('catalog-section') } },
              ],
            },
          ].map((menu) => (
            <div
              key={menu.key}
              className="relative h-[44px] flex items-center"
              onMouseEnter={() => setActiveFlyout(menu.key)}
              onMouseLeave={() => setActiveFlyout(null)}
            >
              <button
                type="button"
                onClick={() => setActiveFlyout(activeFlyout === menu.key ? null : menu.key)}
                className="inline-flex items-center gap-1 hover:text-white"
              >
                <span>{menu.label}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-80" />
              </button>
              <AnimatePresence>
                {activeFlyout === menu.key && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -4 }}
                    style={{ transformOrigin: 'top left' }}
                    className="absolute left-0 top-full mt-0.5 w-60 rounded-2xl bg-white text-[#0F172A] border border-[#E2E8F0] shadow-popover p-2 z-50"
                  >
                    {menu.items.map((item) => (
                      <div key={item.label} className="group/sub relative">
                        <button
                          type="button"
                          onClick={item.action}
                          className="w-full px-3 py-2 rounded-xl hover:bg-[#E6FAF7] flex items-center justify-between text-xs font-semibold text-left"
                        >
                          <span>{item.label}</span>
                          {item.sub && <ChevronRight className="w-3.5 h-3.5 text-ink-400" />}
                        </button>
                        {item.sub && (
                          <div className="hidden group-hover/sub:block absolute left-full top-0 ml-1 w-40 rounded-xl bg-white border border-[#E2E8F0] shadow-popover p-1.5">
                            {item.sub.map((s) => (
                              <button
                                key={s}
                                type="button"
                                onClick={item.action}
                                className="w-full text-left px-2.5 py-1.5 rounded-lg text-[11.5px] hover:bg-[#E6FAF7] font-medium"
                              >
                                {s}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}

          <Link to="/health-corner" className="h-[44px] inline-flex items-center hover:text-white">
            {t('navHealthCorner')}
          </Link>
          <button
            type="button"
            onClick={() => jumpToAnchor('bill-decoder')}
            className="h-[44px] inline-flex items-center hover:text-white"
          >
            {t('navPriceTransparency')}
          </button>
          <Link to="/location" className="h-[44px] inline-flex items-center hover:text-white">
            {t('navStoreLocator')}
          </Link>
        </nav>

        <motion.div
          style={{ scaleX: progressScale, transformOrigin: '0% 50%' }}
          className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-[#14B8A6] via-[#F97316] to-[#DB2777]"
        />
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden overflow-hidden bg-white border-b border-[#E2E8F0] shadow-lg"
          >
            <div className="p-4 space-y-2.5 text-sm font-semibold text-[#0F172A]">
              <div className="flex items-center justify-between bg-[#0D9488] p-2 rounded-xl">
                <span className="text-xs text-white pl-1">Language</span>
                <LanguageToggle idSuffix="mobile" />
              </div>
              <button
                type="button"
                onClick={handleDetectGps}
                className="w-full py-2 px-3 rounded-xl bg-[#E6FAF7] text-[#066A63] text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Navigation className="w-3.5 h-3.5" />
                {t('detectLocation')} ({distanceKm} km)
              </button>
              {[
                { label: 'Home Portal', to: '/' },
                { label: t('navAllCategories'), to: '/categories' },
                { label: t('navHealthCorner'), to: '/health-corner' },
                { label: t('navStoreLocator'), to: '/location' },
                { label: t('adminDashboard'), to: '/admin' },
                { label: t('superAdmin'), to: '/super-admin' },
              ].map((l) => (
                <Link key={l.to} to={l.to} onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2 rounded-xl hover:bg-[#F5F8F8] text-[13px]">
                  {l.label}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
