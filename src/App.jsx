import React, { useEffect, useMemo, useState } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'
import {
  INITIAL_STORE_PROFILE,
  INITIAL_UPLOAD_AUDIT_LOG,
} from './data/storeProfile'
import { INITIAL_MEDICINES } from './data/medicines'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { MedicineDetailDrawer } from './components/MedicineDetailDrawer'
import { CounterListDrawer } from './components/CounterListDrawer'
import { QrPosterModal } from './components/QrPosterModal'
import { Home } from './pages/Home'
import { MedicineDetail } from './pages/MedicineDetail'
import { Location } from './pages/Location'
import { Admin } from './pages/Admin'
import { SuperAdmin } from './pages/SuperAdmin'
import { HealthCorner } from './pages/HealthCorner'
import { CategoriesHub } from './pages/CategoriesHub'
import { VideoGuideModal, ArticleReaderDrawer } from './components/EditorialSections'
import { FloatingHelpCall } from './components/FloatingHelpCall'
import { LanguagePrompt } from './components/LanguageUI'
import { useLanguage } from './context/LanguageContext'
import { STORE_COORDS } from './utils/geo'

const STORAGE_KEYS = {
  store: 'arogyacare_store_v3',
  medicines: 'arogyacare_medicines_v3',
  auditLog: 'arogyacare_audit_v3',
  counter: 'arogyacare_counter_v3',
  mode: 'arogyacare_mode_v3',
  userLoc: 'arogyacare_user_location',
}

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

const DEFAULT_USER_LOC = {
  label: 'Hazratganj',
  city: 'Lucknow',
  pincode: '226001',
  lat: STORE_COORDS.lat,
  lon: STORE_COORDS.lon,
  accuracyMeters: null,
  isExactGps: false,
}

export default function App() {
  const { pathname, hash, state } = useLocation()
  const { showLangPrompt } = useLanguage()

  const [store, setStore] = useState(() => loadJSON(STORAGE_KEYS.store, INITIAL_STORE_PROFILE))
  const [medicines, setMedicines] = useState(() => loadJSON(STORAGE_KEYS.medicines, INITIAL_MEDICINES))
  const [auditLog, setAuditLog] = useState(() => loadJSON(STORAGE_KEYS.auditLog, INITIAL_UPLOAD_AUDIT_LOG))
  const [mode, setMode] = useState(() => loadJSON(STORAGE_KEYS.mode, 'retail'))
  const [userLocation, setUserLocation] = useState(() => loadJSON(STORAGE_KEYS.userLoc, DEFAULT_USER_LOC))
  const [searchQuery, setSearchQuery] = useState('')
  const [searchScope, setSearchScope] = useState('all')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [quickFilterTrigger, setQuickFilterTrigger] = useState(null)
  const [counterEntries, setCounterEntries] = useState(() =>
    loadJSON(STORAGE_KEYS.counter, [
      { id: 'MED-1001', qty: 1 },
      { id: 'MED-1006', qty: 1 },
    ])
  )

  const [activeMedicine, setActiveMedicine] = useState(null)
  const [activeVideo, setActiveVideo] = useState(null)
  const [activeArticle, setActiveArticle] = useState(null)
  const [counterOpen, setCounterOpen] = useState(false)
  const [qrOpen, setQrOpen] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    const targetId =
      state?.scrollToSection ||
      (hash ? hash.replace('#', '') : null)

    if (state?.category !== undefined) {
      setSelectedCategory(state.category)
    }

    if (targetId) {
      const scrollToTarget = () => {
        const el = document.getElementById(targetId)
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
          return true
        }
        return false
      }
      const t1 = window.setTimeout(scrollToTarget, 80)
      const t2 = window.setTimeout(scrollToTarget, 320)
      const t3 = window.setTimeout(scrollToTarget, 650)
      return () => {
        window.clearTimeout(t1)
        window.clearTimeout(t2)
        window.clearTimeout(t3)
      }
    }

    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash, state])
  useEffect(() => { try { localStorage.setItem(STORAGE_KEYS.store, JSON.stringify(store)) } catch {} }, [store])
  useEffect(() => { try { localStorage.setItem(STORAGE_KEYS.medicines, JSON.stringify(medicines)) } catch {} }, [medicines])
  useEffect(() => { try { localStorage.setItem(STORAGE_KEYS.auditLog, JSON.stringify(auditLog)) } catch {} }, [auditLog])
  useEffect(() => { try { localStorage.setItem(STORAGE_KEYS.counter, JSON.stringify(counterEntries)) } catch {} }, [counterEntries])
  useEffect(() => { try { localStorage.setItem(STORAGE_KEYS.mode, JSON.stringify(mode)) } catch {} }, [mode])
  useEffect(() => { try { localStorage.setItem(STORAGE_KEYS.userLoc, JSON.stringify(userLocation)) } catch {} }, [userLocation])

  const notify = (msg) => {
    setToast(msg)
    window.clearTimeout(notify._t)
    notify._t = window.setTimeout(() => setToast(null), 2700)
  }

  const counterIds = useMemo(() => new Set(counterEntries.map((e) => e.id)), [counterEntries])
  const counterItems = useMemo(
    () => counterEntries.map((e) => {
      const med = medicines.find((m) => m.id === e.id)
      return med ? { medicine: med, qty: e.qty } : null
    }).filter(Boolean),
    [counterEntries, medicines]
  )

  const handleToggleSave = (medicine) => {
    setCounterEntries((prev) => {
      const exists = prev.find((e) => e.id === medicine.id)
      if (exists) {
        notify(`Removed ${medicine.brand} from Visit List`)
        return prev.filter((e) => e.id !== medicine.id)
      }
      notify(`Saved ${medicine.brand} to Visit List`)
      return [...prev, { id: medicine.id, qty: 1 }]
    })
  }

  const handleUpdateCounterQty = (id, qty) => {
    if (qty <= 0) {
      setCounterEntries((prev) => prev.filter((e) => e.id !== id))
      return
    }
    setCounterEntries((prev) => prev.map((e) => (e.id === id ? { ...e, qty } : e)))
  }

  const handleBulkSync = (fileName) => {
    const nowIso = new Date().toISOString()
    setStore((prev) => ({
      ...prev,
      lastUpdatedAt: nowIso,
      erpSource: fileName ? `Uploaded: ${fileName.slice(0, 28)}` : 'Marg ERP 9+ CSV Export',
    }))
    setAuditLog((prev) => [
      {
        id: `AUD-${905 + prev.length}`,
        timestamp: nowIso,
        fileName: fileName || 'marg_stock_sync.csv',
        erp: fileName?.toLowerCase().includes('xlsx') ? 'RetailGraph' : 'Marg ERP 9+',
        skuCount: medicines.length,
        updatedBy: `${store.pharmacist.name} (${store.pharmacist.uppcId})`,
        status: 'verified',
      },
      ...prev,
    ])
  }

  // Auto-hide FloatingHelpCall when any drawer, modal, or non-blocking LanguagePrompt is open
  const hideFab =
    showLangPrompt ||
    Boolean(activeMedicine) ||
    Boolean(activeVideo) ||
    Boolean(activeArticle) ||
    counterOpen ||
    qrOpen

  return (
    <div className="min-h-screen flex flex-col bg-[#E6ECF2] text-[#0F172A] relative">
      <div aria-hidden="true" className="micro-grain-overlay fixed inset-0 z-50 pointer-events-none opacity-[0.02]" />

      <Header
        store={store}
        mode={mode}
        userLocation={userLocation}
        setUserLocation={setUserLocation}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        searchScope={searchScope}
        setSearchScope={setSearchScope}
        medicines={medicines}
        counterCount={counterItems.length}
        onOpenCounterList={() => setCounterOpen(true)}
        onSelectMedicine={(med) => setActiveMedicine(med)}
        onQuickCategory={(cat) => setSelectedCategory(cat)}
        onQuickFilter={(type) => {
          setQuickFilterTrigger(type)
          setTimeout(() => setQuickFilterTrigger(null), 300)
        }}
        onNotify={notify}
      />

      <div className="flex-1">
        <Routes>
          <Route
            path="/"
            element={
              <Home
                store={store}
                medicines={medicines}
                auditLog={auditLog}
                mode={mode}
                setMode={setMode}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                searchScope={searchScope}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                quickFilterTrigger={quickFilterTrigger}
                counterIds={counterIds}
                onToggleSave={handleToggleSave}
                onSelectMedicine={(med) => setActiveMedicine(med)}
                onOpenQrQuick={() => setQrOpen(true)}
                onWatchVideo={(v) => setActiveVideo(v)}
                onReadArticle={(a) => setActiveArticle(a)}
              />
            }
          />
          <Route path="/categories" element={<CategoriesHub onSelectCategory={(c) => setSelectedCategory(c)} onSelectManufacturer={(m) => setSearchQuery(m)} onNotify={notify} />} />
          <Route path="/health-corner" element={<HealthCorner onReadArticle={(a) => setActiveArticle(a)} />} />
          <Route path="/medicine/:id" element={<MedicineDetail medicines={medicines} mode={mode} store={store} counterIds={counterIds} onToggleSave={handleToggleSave} />} />
          <Route
            path="/location"
            element={
              <Location
                store={store}
                userLocation={userLocation}
                selectedLocation={{ id: 'user', area: userLocation.label, pincode: userLocation.pincode, distanceKm: 0.3, eta: 'Hazratganj area' }}
                setSelectedLocation={(loc) => setUserLocation({ ...DEFAULT_USER_LOC, label: loc.area, pincode: loc.pincode, lat: loc.lat ?? DEFAULT_USER_LOC.lat, lon: loc.lon ?? DEFAULT_USER_LOC.lon, isExactGps: false })}
              />
            }
          />
          <Route path="/admin" element={<Admin store={store} onUpdateStore={(p) => setStore((s) => ({ ...s, ...p }))} medicines={medicines} onUpdateMedicine={(id, p) => setMedicines((ms) => ms.map((m) => (m.id === id ? { ...m, ...p } : m)))} onBulkSync={handleBulkSync} auditLog={auditLog} onMarkAllOut={() => setMedicines((ms) => ms.map((m) => ({ ...m, status: 'out_of_stock', qty: 0 })))} onResetDemo={() => { setStore(INITIAL_STORE_PROFILE); setMedicines(INITIAL_MEDICINES); setAuditLog(INITIAL_UPLOAD_AUDIT_LOG) }} onNotify={notify} />} />
          <Route path="/super-admin" element={<SuperAdmin onNotify={notify} />} />
        </Routes>
      </div>

      <Footer store={store} />

      <MedicineDetailDrawer medicine={activeMedicine} allMedicines={medicines} mode={mode} store={store} onClose={() => setActiveMedicine(null)} onSelectMedicine={(med) => setActiveMedicine(med)} isSaved={(id) => counterIds.has(id)} onToggleSave={handleToggleSave} />
      <CounterListDrawer isOpen={counterOpen} onClose={() => setCounterOpen(false)} items={counterItems} mode={mode} store={store} onUpdateQty={handleUpdateCounterQty} onRemove={(id) => setCounterEntries((prev) => prev.filter((e) => e.id !== id))} onClear={() => { setCounterEntries([]); notify('Visit List cleared') }} />
      <QrPosterModal isOpen={qrOpen} onClose={() => setQrOpen(false)} store={store} />
      <VideoGuideModal video={activeVideo} onClose={() => setActiveVideo(null)} />
      <ArticleReaderDrawer article={activeArticle} onClose={() => setActiveArticle(null)} />

      {/* Non-blocking first-visit language prompt (NO dark backdrop!) */}
      <LanguagePrompt />

      {/* Global Floating Help & Call Desk (auto-hides when drawers/modals/LanguagePrompt open) */}
      <FloatingHelpCall store={store} hidden={hideFab} onNotify={notify} />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            className="no-print fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-xl bg-[#093C39] text-white text-xs font-semibold shadow-popover border border-white/15 inline-flex items-center gap-2 max-w-[90vw]"
          >
            <CheckCircle2 className="w-4 h-4 text-[#DCFCE7] shrink-0" />
            <span className="truncate">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
