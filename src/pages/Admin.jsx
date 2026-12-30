import React, { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import {
  UploadCloud,
  FileSpreadsheet,
  Search,
  RotateCcw,
  ShieldCheck,
  QrCode,
  Printer,
  CheckCircle2,
  AlertTriangle,
  Package,
  CalendarClock,
  Save,
  Trash2,
  History,
  Award,
  Lock,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Columns,
  Smartphone,
  Mail,
} from 'lucide-react'
import {
  STATUS_META,
  daysSince,
  formatDisplayDate,
  formatINR,
} from '../data/medicines'
import {
  RollingNumber,
  ProgressButton,
  HoldToConfirmButton,
  ToggleSquash,
} from '../components/MotionPrimitives'
import { QrStandeeCard } from '../components/QrPosterModal'

const COLUMN_MAPPING_PRESETS = {
  'Marg ERP 9+': [
    { source: 'ITEM_NAME', target: 'Brand Name', sample: 'DOLO 650 TAB' },
    { source: 'SALT_COMP', target: 'Generic Salt', sample: 'Paracetamol 650mg' },
    { source: 'CLOSING_QTY', target: 'Stock Qty', sample: '248' },
    { source: 'P_RATE / PTR', target: 'Wholesale PTR', sample: '24.15' },
    { source: 'MRP_AMT', target: 'MRP (₹)', sample: '33.90' },
  ],
  RetailGraph: [
    { source: 'Product', target: 'Brand Name', sample: 'AUGMENTIN 625 DUO' },
    { source: 'Molecule', target: 'Generic Salt', sample: 'Amoxycillin+Clav' },
    { source: 'CurrStock', target: 'Stock Qty', sample: '84' },
    { source: 'PurRate', target: 'Wholesale PTR', sample: '162.80' },
    { source: 'MRP', target: 'MRP (₹)', sample: '223.40' },
  ],
  'Busy ERP': [
    { source: 'ItemName', target: 'Brand Name', sample: 'PAN-D CAP PR' },
    { source: 'Alias / Salt', target: 'Generic Salt', sample: 'Pantoprazole+Dom' },
    { source: 'Stock', target: 'Stock Qty', sample: '194' },
    { source: 'SalePrice', target: 'Consumer PTC', sample: '185.00' },
    { source: 'MRP', target: 'MRP (₹)', sample: '215.00' },
  ],
  'Tally CSV': [
    { source: 'Stock Item', target: 'Brand Name', sample: 'TELMA 40 TAB' },
    { source: 'Description', target: 'Generic Salt', sample: 'Telmisartan 40mg' },
    { source: 'Closing Bal', target: 'Stock Qty', sample: '138' },
    { source: 'Std Cost', target: 'Wholesale PTR', sample: '174.60' },
    { source: 'MRP Rate', target: 'MRP (₹)', sample: '249.50' },
  ],
}

export function Admin({
  store,
  onUpdateStore,
  medicines,
  onUpdateMedicine,
  onBulkSync,
  auditLog = [],
  onMarkAllOut,
  onResetDemo,
  onNotify,
}) {
  // (a) Mock Owner Login gate (persisted in sessionStorage so refresh stays signed in)
  const [authed, setAuthed] = useState(() => {
    try {
      return sessionStorage.getItem('arogyacare_admin_auth') === '1'
    } catch {
      return false
    }
  })
  const [loginMode, setLoginMode] = useState('otp') // 'otp' | 'email'
  const [loginPhone, setLoginPhone] = useState('9839044210')
  const [loginEmail, setLoginEmail] = useState('owner@arogyacarepharmacy.in')
  const [loginPass, setLoginPass] = useState('••••••••')

  const [tab, setTab] = useState('stock') // 'stock' | 'profile' | 'qr'
  const [search, setSearch] = useState('')
  const [stockPage, setStockPage] = useState(1)
  const stockPageSize = 8

  const [isDragging, setIsDragging] = useState(false)
  const [selectedErp, setSelectedErp] = useState('Marg ERP 9+')
  const [selectedFileName, setSelectedFileName] = useState('')
  const [fileError, setFileError] = useState('')
  const [uploadState, setUploadState] = useState('idle')
  const [uploadProgress, setUploadProgress] = useState(0)
  const [qrBtnState, setQrBtnState] = useState('idle')
  const [qrBtnProgress, setQrBtnProgress] = useState(0)
  const [posterSize, setPosterSize] = useState('A4')
  const [profileForm, setProfileForm] = useState({
    name: store.name,
    form20Number: store.form20Number,
    form20ValidUpto: store.form20ValidUpto,
    form21Number: store.form21Number,
    form21ValidUpto: store.form21ValidUpto,
    phone: store.phone,
    pharmacistName: store.pharmacist.name,
    uppcId: store.pharmacist.uppcId,
  })
  const fileInputRef = useRef(null)

  useEffect(() => {
    setProfileForm({
      name: store.name,
      form20Number: store.form20Number,
      form20ValidUpto: store.form20ValidUpto,
      form21Number: store.form21Number,
      form21ValidUpto: store.form21ValidUpto,
      phone: store.phone,
      pharmacistName: store.pharmacist.name,
      uppcId: store.pharmacist.uppcId,
    })
  }, [store])

  useEffect(() => {
    setStockPage(1)
  }, [search])

  const counts = useMemo(() => {
    return medicines.reduce(
      (acc, m) => {
        acc.total += 1
        if (m.status === 'in_stock') acc.inStock += 1
        else if (m.status === 'low_stock') acc.lowStock += 1
        else acc.outOfStock += 1
        return acc
      },
      { total: 0, inStock: 0, lowStock: 0, outOfStock: 0 }
    )
  }, [medicines])

  const ageDays = daysSince(store.lastUpdatedAt)
  const isFresh = ageDays <= 7

  const filteredStock = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return medicines
    return medicines.filter(
      (m) =>
        m.brand.toLowerCase().includes(q) ||
        m.genericSalt.toLowerCase().includes(q) ||
        m.manufacturer.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q)
    )
  }, [medicines, search])

  const totalStockPages = Math.max(1, Math.ceil(filteredStock.length / stockPageSize))
  const safeStockPage = Math.min(stockPage, totalStockPages)
  const paginatedStock = filteredStock.slice(
    (safeStockPage - 1) * stockPageSize,
    safeStockPage * stockPageSize
  )

  const enterAdmin = (label = 'Signed in to ArogyaCare Owner Desk (demo session).') => {
    setAuthed(true)
    try {
      sessionStorage.setItem('arogyacare_admin_auth', '1')
    } catch { /* ignore */ }
    onNotify(label)
  }

  const signOutAdmin = () => {
    setAuthed(false)
    try {
      sessionStorage.removeItem('arogyacare_admin_auth')
    } catch { /* ignore */ }
    onNotify('Signed out of Owner Admin panel.')
  }

  const runSimulatedUpload = (fileName) => {
    setFileError('')
    setSelectedFileName(fileName)
    setUploadState('loading')
    setUploadProgress(10)

    const steps = [28, 52, 76, 94, 100]
    steps.forEach((pct, idx) => {
      setTimeout(() => {
        setUploadProgress(pct)
        if (pct === 100) {
          setUploadState('success')
          onBulkSync(fileName)
          onNotify(`Stock synced from "${fileName}" — Tamper Audit Log & timestamp updated.`)
          setTimeout(() => {
            setUploadState('idle')
            setUploadProgress(0)
          }, 2600)
        }
      }, (idx + 1) * 300)
    })
  }

  // (b) Strict .csv / .xlsx file-type validation
  const handleFilePick = (file) => {
    if (!file) return
    const validExt = /\.(csv|xlsx|xls)$/i.test(file.name)
    if (!validExt) {
      setFileError(`Invalid file type "${file.name}". Only .csv, .xlsx, or .xls ERP exports are accepted.`)
      return
    }
    setFileError('')
    runSimulatedUpload(file.name)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFilePick(file)
  }

  const runQrPrintFlow = () => {
    setQrBtnState('loading')
    setQrBtnProgress(25)
    const steps = [60, 88, 100]
    steps.forEach((pct, idx) => {
      setTimeout(() => {
        setQrBtnProgress(pct)
        if (pct === 100) {
          setQrBtnState('success')
          onNotify(`${posterSize} Counter QR Standee ready — opening print view.`)
          setTimeout(() => window.print(), 250)
          setTimeout(() => {
            setQrBtnState('idle')
            setQrBtnProgress(0)
          }, 2200)
        }
      }, (idx + 1) * 260)
    })
  }

  const cycleStatus = (med) => {
    const order = ['in_stock', 'low_stock', 'out_of_stock']
    const nextStatus = order[(order.indexOf(med.status) + 1) % order.length]
    const nextQty =
      nextStatus === 'out_of_stock' ? 0 : nextStatus === 'low_stock' ? 10 : Math.max(med.qty, 85)
    onUpdateMedicine(med.id, { status: nextStatus, qty: nextQty })
    onNotify(`${med.brand} set to ${STATUS_META[nextStatus].label}.`)
  }

  const handleSaveProfile = (e) => {
    e.preventDefault()
    onUpdateStore({
      name: profileForm.name.trim() || store.name,
      form20Number: profileForm.form20Number.trim() || store.form20Number,
      form20ValidUpto: profileForm.form20ValidUpto.trim() || store.form20ValidUpto,
      form21Number: profileForm.form21Number.trim() || store.form21Number,
      form21ValidUpto: profileForm.form21ValidUpto.trim() || store.form21ValidUpto,
      phone: profileForm.phone.trim() || store.phone,
      pharmacist: {
        ...store.pharmacist,
        name: profileForm.pharmacistName.trim() || store.pharmacist.name,
        uppcId: profileForm.uppcId.trim() || store.pharmacist.uppcId,
      },
    })
    onNotify('Licence & pharmacist details updated across Home and QR Poster.')
  }

  // (a) Clean Owner Login Gate
  if (!authed) {
    return (
      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10 sm:py-16 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="w-full max-w-[440px] rounded-3xl bg-white border border-[#E5E7EB] shadow-popover overflow-hidden"
        >
          <div className="bg-gradient-to-br from-[#0A5C61] via-[#0277BD] to-[#1E40AF] text-white p-6 space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-[10.5px] font-bold">
              <Lock className="w-3 h-3" />
              <span>Authorized Pharmacy Owner Desk</span>
            </div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight">
              Owner Admin Sign-In
            </h1>
            <p className="text-xs text-sky-100/90">
              {store.name} • Form 20: <span className="font-mono">{store.form20Number}</span>
            </p>
          </div>

          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F5F8F8] border border-[#E5E7EB] text-xs font-semibold">
              {[
                { id: 'otp', label: 'Mobile OTP', icon: Smartphone },
                { id: 'email', label: 'Email & Pass', icon: Mail },
              ].map((m) => {
                const Icon = m.icon
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setLoginMode(m.id)}
                    className={`py-2 rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors ${
                      loginMode === m.id
                        ? 'bg-white text-[#0A5C61] shadow-sm border border-[#E5E7EB]'
                        : 'text-[#475569]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {m.label}
                  </button>
                )
              })}
            </div>

            {loginMode === 'otp' ? (
              <div className="space-y-3">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[#0F172A]">Registered Mobile No.</span>
                  <input
                    type="tel"
                    value={loginPhone}
                    onChange={(e) => setLoginPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] font-mono text-sm focus:outline-none focus:border-[#0A5C61]"
                  />
                </label>
                <div className="text-[11px] text-[#0A5C61] bg-[#CCFBF1]/50 border border-[#5EEAD4] rounded-lg px-3 py-2">
                  Phase 1 Demo: Click <strong>Demo Enter</strong> below to skip SMS OTP verification.
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[#0F172A]">Owner Email</span>
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] text-sm focus:outline-none focus:border-[#0A5C61]"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[#0F172A]">Password</span>
                  <input
                    type="password"
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] text-sm focus:outline-none focus:border-[#0A5C61]"
                  />
                </label>
              </div>
            )}

            <button
              type="button"
              onClick={() => enterAdmin()}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#0A5C61] to-[#2563EB] hover:opacity-95 text-white text-sm font-bold shadow-sm transition-opacity"
            >
              Demo Enter → Open Owner Dashboard
            </button>
          </div>
        </motion.div>
      </main>
    )
  }

  return (
    <main className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Top Banner */}
      <div className="no-print flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0A5C61]">
            <ShieldCheck className="w-3.5 h-3.5" />
            Pharmacy Owner Self-Service Panel
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight mt-0.5">
            {store.name} — Admin Desk
          </h1>
          <p className="text-xs sm:text-[13px] text-[#475569] mt-0.5">
            Last weekly sync: <span className="font-mono font-semibold text-[#0F172A]">{formatDisplayDate(store.lastUpdatedAt)}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start">
          {/* Admin Tabs (Tab Pill Glide) */}
          <div className="inline-flex p-1 rounded-xl bg-white border border-[#E5E7EB] shadow-sm overflow-x-auto max-w-full">
            {[
              { id: 'stock', label: 'Stock & CSV Upload', icon: FileSpreadsheet },
              { id: 'profile', label: 'Licence & Pharmacist', icon: ShieldCheck },
              { id: 'qr', label: 'Counter QR Poster', icon: QrCode },
            ].map((t) => {
              const Icon = t.icon
              const active = tab === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`relative px-3 sm:px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    active ? 'text-white' : 'text-ink-600 hover:text-ink-900'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-tab-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-[#0A5C61]"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">{t.label}</span>
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={signOutAdmin}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#FEE2E2] hover:border-[#FCA5A5] hover:text-[#B91C1C] text-xs font-semibold text-[#475569] transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="no-print grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { label: 'Total Listed SKUs', value: counts.total, sub: '5,000+ CSV rows ready', icon: Package, tone: 'text-[#0F172A] bg-ink-100' },
          { label: 'In Stock Now', value: counts.inStock, sub: `${counts.total ? Math.round((counts.inStock / counts.total) * 100) : 0}% availability`, icon: CheckCircle2, tone: 'text-[#15803D] bg-[#DCFCE7]' },
          { label: 'Low / Out of Stock', value: counts.lowStock + counts.outOfStock, sub: `${counts.lowStock} low • ${counts.outOfStock} out`, icon: AlertTriangle, tone: 'text-[#B45309] bg-[#FEF3C7]' },
          { label: 'Days Since Last Sync', value: ageDays, sub: isFresh ? 'Compliant (≤ 7 days)' : 'Update Overdue', icon: CalendarClock, tone: isFresh ? 'text-[#0A5C61] bg-[#CCFBF1]' : 'text-[#DC2626] bg-[#FEE2E2]' },
        ].map((kpi) => {
          const Icon = kpi.icon
          return (
            <div
              key={kpi.label}
              className="rounded-2xl bg-white border border-[#E5E7EB] shadow-card p-4 flex items-start justify-between gap-3"
            >
              <div>
                <div className="text-[11px] font-semibold text-[#475569]">{kpi.label}</div>
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1 leading-none">
                  <RollingNumber value={kpi.value} />
                </div>
                <div className="text-[11px] text-[#475569] mt-1.5">{kpi.sub}</div>
              </div>
              <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${kpi.tone}`}>
                <Icon className="w-5 h-5" />
              </span>
            </div>
          )
        })}
      </div>

      {/* TAB 1: Stock & CSV Upload + Column Mapping Preview + Tamper Audit Log */}
      {tab === 'stock' && (
        <div className="no-print space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Upload Zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault()
                setIsDragging(true)
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`lg:col-span-7 rounded-2xl border-2 border-dashed p-6 text-center transition-all ${
                isDragging
                  ? 'border-[#0A5C61] bg-[#CCFBF1]/40 scale-[1.005]'
                  : 'border-ink-300 bg-white hover:border-[#0A5C61]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                className="hidden"
                onChange={(e) => handleFilePick(e.target.files?.[0])}
              />
              <div className="w-12 h-12 rounded-2xl bg-[#CCFBF1] border border-[#5EEAD4] text-[#0A5C61] flex items-center justify-center mx-auto mb-3">
                <UploadCloud className="w-6 h-6" />
              </div>

              <div className="flex flex-wrap justify-center gap-1.5 mb-2">
                {Object.keys(COLUMN_MAPPING_PRESETS).map((erp) => (
                  <button
                    key={erp}
                    type="button"
                    onClick={() => setSelectedErp(erp)}
                    className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-mono font-bold border transition-colors ${
                      selectedErp === erp
                        ? 'bg-[#0A5C61] text-white border-[#0A5C61]'
                        : 'bg-[#F5F8F8] text-[#475569] border-[#E5E7EB] hover:border-[#0A5C61]'
                    }`}
                  >
                    {erp}
                  </button>
                ))}
              </div>

              <h2 className="font-display text-base sm:text-lg font-extrabold text-[#0F172A]">
                1-Click Weekly Stock Upload (.csv / .xlsx)
              </h2>
              <p className="text-xs text-[#475569] mt-1 max-w-lg mx-auto">
                Strict <code className="font-mono">.csv / .xlsx</code> validation enabled • <strong>5,000+ rows ready</strong> batch parser for fast weekly updates.
              </p>

              {fileError && (
                <div className="mt-3 rounded-lg bg-[#FEE2E2] border border-[#FCA5A5] text-[#B91C1C] px-3 py-2 text-xs font-semibold">
                  {fileError}
                </div>
              )}

              {selectedFileName && !fileError && (
                <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-[11px] font-mono">
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>{selectedFileName}</span>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <ProgressButton
                  state={uploadState}
                  progress={uploadProgress}
                  idleLabel="Select .csv / .xlsx File"
                  loadingLabel="Validating & Parsing…"
                  successLabel="Synced & Audit Logged"
                  icon={UploadCloud}
                  onClick={() => fileInputRef.current?.click()}
                />
                <button
                  type="button"
                  disabled={uploadState === 'loading'}
                  onClick={() => runSimulatedUpload(`${selectedErp.toLowerCase().replace(/[^a-z0-9]/g, '_')}_2026-12-30.csv`)}
                  className="px-4 py-2.5 rounded-lg border border-[#E5E7EB] bg-[#F5F8F8] hover:bg-[#CCFBF1]/50 text-[#0F172A] text-xs font-semibold transition-colors disabled:opacity-50"
                >
                  Simulate {selectedErp} Sync
                </button>
              </div>
            </div>

            {/* (b) Column-Mapping Preview + Hold-to-Confirm */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl bg-white border border-[#E5E7EB] shadow-card overflow-hidden">
                <div className="px-4 py-2.5 bg-[#EFF6FF] border-b border-[#BFDBFE] flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8]">
                    <Columns className="w-3.5 h-3.5" />
                    Column Mapping Preview ({selectedErp})
                  </span>
                  <span className="text-[10px] font-mono font-bold text-[#15803D] bg-[#DCFCE7] px-2 py-0.5 rounded-full">
                    Auto-Matched
                  </span>
                </div>
                <table className="w-full text-[11px] text-left">
                  <thead className="bg-[#F5F8F8] text-ink-500 border-b border-[#E5E7EB]">
                    <tr>
                      <th className="py-1.5 px-3 font-semibold">ERP Column</th>
                      <th className="py-1.5 px-2 font-semibold">→ Portal Field</th>
                      <th className="py-1.5 px-3 font-semibold">Sample</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink-100 font-mono">
                    {COLUMN_MAPPING_PRESETS[selectedErp].map((m) => (
                      <tr key={m.source}>
                        <td className="py-1.5 px-3 text-[#2563EB] font-semibold">{m.source}</td>
                        <td className="py-1.5 px-2 font-sans text-[#0F172A] font-medium">{m.target}</td>
                        <td className="py-1.5 px-3 text-[#475569] truncate max-w-[110px]">{m.sample}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="rounded-2xl bg-white border border-[#E5E7EB] shadow-card p-4 space-y-2.5">
                <div className="text-xs font-bold text-[#0F172A]">
                  Bulk Safeguards (Hold 1 Second to Confirm)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <HoldToConfirmButton
                    label="Mark All Out"
                    holdingLabel="Hold…"
                    confirmedLabel="Marked Out"
                    icon={Trash2}
                    variant="amber"
                    className="w-full py-2"
                    onConfirm={() => {
                      onMarkAllOut()
                      onNotify('All medicines marked Out of Stock (demo action).')
                    }}
                  />
                  <HoldToConfirmButton
                    label="Reset Demo Data"
                    holdingLabel="Hold…"
                    confirmedLabel="Reset Done"
                    icon={RotateCcw}
                    variant="danger"
                    className="w-full py-2"
                    onConfirm={() => {
                      onResetDemo()
                      onNotify('Catalog, audit log & licence restored.')
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Searchable + Paginated Stock Management Table */}
          <div className="rounded-2xl bg-white border border-[#E5E7EB] shadow-card overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 border-b border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#F5F8F8]">
              <div>
                <h3 className="font-display text-sm font-bold text-[#0F172A]">
                  Inline Inventory, Toggle Squash &amp; PTR/PTC Controls ({filteredStock.length})
                </h3>
                <p className="text-[11px] text-[#475569]">
                  PTR = Wholesale Purchase Price • PTC = Consumer/In-Patient Price
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="w-3.5 h-3.5 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter brand, salt, or SKU…"
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white text-xs focus:outline-none focus:border-[#0A5C61]"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[820px]">
                <thead>
                  <tr className="border-b border-[#E5E7EB] bg-white text-[10.5px] font-bold uppercase tracking-wider text-ink-500">
                    <th className="py-2.5 pl-4 pr-3">Brand &amp; SKU</th>
                    <th className="py-2.5 px-3">Generic Salt</th>
                    <th className="py-2.5 px-3 text-center">In Stock</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                    <th className="py-2.5 px-3 text-right">Qty</th>
                    <th className="py-2.5 px-3 text-right">PTR (Whl)</th>
                    <th className="py-2.5 px-3 text-right text-[#2563EB]">PTC (Cons)</th>
                    <th className="py-2.5 pl-3 pr-4 text-right">MRP (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100 text-xs">
                  {paginatedStock.map((med) => {
                    const st = STATUS_META[med.status]
                    return (
                      <tr key={med.id} className="hover:bg-[#F5F8F8] transition-colors">
                        <td className="py-2.5 pl-4 pr-3">
                          <div className="font-semibold text-[#0F172A]">{med.brand}</div>
                          <div className="text-[10.5px] font-mono text-ink-400">
                            {med.id} • {med.manufacturer}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-[#475569] max-w-[200px] truncate">
                          {med.genericSalt}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <ToggleSquash
                            size="sm"
                            checked={med.status === 'in_stock'}
                            ariaLabel={`Toggle ${med.brand} in stock`}
                            onChange={(checked) => {
                              onUpdateMedicine(med.id, {
                                status: checked ? 'in_stock' : 'out_of_stock',
                                qty: checked ? Math.max(med.qty, 60) : 0,
                              })
                              onNotify(`${med.brand} switched to ${checked ? 'In Stock' : 'Out of Stock'}.`)
                            }}
                          />
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => cycleStatus(med)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10.5px] font-bold border transition-transform active:scale-95 ${st.pill}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                            {st.label}
                          </button>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <input
                            type="number"
                            min={0}
                            value={med.qty}
                            onChange={(e) => {
                              const qty = Math.max(0, Number(e.target.value) || 0)
                              const status = qty === 0 ? 'out_of_stock' : qty <= 15 ? 'low_stock' : 'in_stock'
                              onUpdateMedicine(med.id, { qty, status })
                            }}
                            aria-label={`${med.brand} quantity`}
                            className="w-16 text-right px-2 py-1 rounded border border-[#E5E7EB] font-mono text-xs tnum focus:outline-none focus:border-[#0A5C61]"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <input
                            type="number"
                            step="0.5"
                            min={0}
                            value={med.ptr}
                            onChange={(e) => onUpdateMedicine(med.id, { ptr: Math.max(0, Number(e.target.value) || 0) })}
                            aria-label={`${med.brand} PTR`}
                            className="w-20 text-right px-2 py-1 rounded border border-[#E5E7EB] font-mono text-xs tnum focus:outline-none focus:border-[#0A5C61]"
                          />
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <input
                            type="number"
                            step="0.5"
                            min={0}
                            value={med.ptc}
                            onChange={(e) => onUpdateMedicine(med.id, { ptc: Math.max(0, Number(e.target.value) || 0) })}
                            aria-label={`${med.brand} PTC`}
                            className="w-20 text-right px-2 py-1 rounded border border-[#BFDBFE] bg-[#EFF6FF] font-mono font-semibold text-[#1D4ED8] text-xs tnum focus:outline-none focus:border-[#2563EB]"
                          />
                        </td>
                        <td className="py-2.5 pl-3 pr-4 text-right font-mono font-bold text-[#0F172A] tnum">
                          {formatINR(med.mrp)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* (d) Admin Table Pagination */}
            {totalStockPages > 1 && (
              <div className="px-4 py-3 border-t border-[#E5E7EB] bg-[#F5F8F8] flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[#475569] tnum">
                  Page <strong>{safeStockPage}</strong> of <strong>{totalStockPages}</strong> ({filteredStock.length} total SKUs)
                </span>
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={safeStockPage <= 1}
                    onClick={() => setStockPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E5E7EB] bg-white font-semibold disabled:opacity-40"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Prev
                  </button>
                  {Array.from({ length: totalStockPages }).map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setStockPage(i + 1)}
                      className={`w-7 h-7 rounded-lg font-mono font-bold ${
                        safeStockPage === i + 1
                          ? 'bg-[#0A5C61] text-white'
                          : 'border border-[#E5E7EB] bg-white text-[#475569]'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={safeStockPage >= totalStockPages}
                    onClick={() => setStockPage((p) => Math.min(totalStockPages, p + 1))}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[#E5E7EB] bg-white font-semibold disabled:opacity-40"
                  >
                    Next
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* (c) Tamper Audit Log Table */}
          <div className="rounded-2xl bg-white border border-[#E5E7EB] shadow-card overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 border-b border-[#E5E7EB] bg-[#F5F8F8] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[#6D28D9]" />
                <h3 className="font-display text-sm font-bold text-[#0F172A]">
                  Tamper Audit Log ({auditLog.length} Weekly Entries)
                </h3>
              </div>
              <span className="text-[10.5px] font-mono px-2 py-0.5 rounded-full bg-[#F5F3FF] border border-[#DDD6FE] text-[#6D28D9] font-bold">
                Immutable Upload History
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[780px] text-xs">
                <thead>
                  <tr className="border-b border-[#E5E7EB] bg-white text-[10.5px] font-bold uppercase tracking-wider text-ink-500">
                    <th className="py-2.5 pl-4 pr-3">Log ID</th>
                    <th className="py-2.5 px-3">Exact Timestamp</th>
                    <th className="py-2.5 px-3">Uploader Name</th>
                    <th className="py-2.5 px-3">Uploaded File</th>
                    <th className="py-2.5 px-3 text-center">Rows</th>
                    <th className="py-2.5 px-3">Checksum</th>
                    <th className="py-2.5 pl-3 pr-4 text-right">Integrity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-100">
                  {auditLog.map((row, idx) => (
                    <tr key={row.id} className="hover:bg-[#F5F8F8]">
                      <td className="py-2.5 pl-4 pr-3 font-mono font-semibold text-[#0F172A]">{row.id}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-[#0F172A] tnum">{formatDisplayDate(row.timestamp)}</td>
                      <td className="py-2.5 px-3 text-[#475569]">{row.updatedBy}</td>
                      <td className="py-2.5 px-3 font-mono text-[11px] text-[#0A5C61]">{row.fileName}</td>
                      <td className="py-2.5 px-3 text-center font-mono font-bold text-[#0F172A] tnum">{row.skuCount}</td>
                      <td className="py-2.5 px-3 font-mono text-[10.5px] text-ink-400">
                        sha256:9f{idx}a…{row.id.slice(-3)}e
                      </td>
                      <td className="py-2.5 pl-3 pr-4 text-right">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#DCFCE7] border border-[#86EFAC] text-[#15803D] text-[10px] font-bold">
                          <CheckCircle2 className="w-3 h-3" />
                          Verified
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Licence & Pharmacist Editor + Live Preview */}
      {tab === 'profile' && (
        <div className="no-print grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <form
            onSubmit={handleSaveProfile}
            className="lg:col-span-7 rounded-2xl bg-white border border-[#E5E7EB] shadow-card p-5 sm:p-6 space-y-5"
          >
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#0F172A]">
                Drug Licence &amp; Pharmacist Credentials
              </h2>
              <p className="text-xs text-[#475569] mt-0.5">
                Live preview updates as you type; Save applies across Home and printable QR standee.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { key: 'name', label: 'Pharmacy Name', mono: false },
                { key: 'phone', label: 'Store Phone Number', mono: true },
                { key: 'form20Number', label: 'Form 20 Licence No.', mono: true },
                { key: 'form20ValidUpto', label: 'Form 20 Valid Up To', mono: false },
                { key: 'form21Number', label: 'Form 21 Licence No.', mono: true },
                { key: 'form21ValidUpto', label: 'Form 21 Valid Up To', mono: false },
                { key: 'pharmacistName', label: 'Pharmacist Full Name', mono: false },
                { key: 'uppcId', label: 'UPPC Registration ID', mono: true },
              ].map((f) => (
                <label key={f.key} className="space-y-1">
                  <span className="text-[11.5px] font-semibold text-ink-700">{f.label}</span>
                  <input
                    type="text"
                    value={profileForm[f.key]}
                    onChange={(e) => setProfileForm({ ...profileForm, [f.key]: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border border-[#E5E7EB] text-sm focus:outline-none focus:border-[#0A5C61] ${
                      f.mono ? 'font-mono' : ''
                    }`}
                  />
                </label>
              ))}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A5C61] hover:bg-[#074F4B] text-white text-sm font-bold transition-colors"
              >
                <Save className="w-4 h-4" />
                Save Licence Updates
              </button>
            </div>
          </form>

          <div className="lg:col-span-5 rounded-2xl bg-[#E6F4F3] border border-[#99F6E4] p-5 space-y-4">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#0A5C61]">
              Live Inspector Card Preview
            </div>
            <div className="rounded-2xl bg-white border border-[#E5E7EB] shadow-card p-4 space-y-3">
              <div>
                <div className="text-xs font-bold text-[#16A34A] inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Licensed Outlet
                </div>
                <h3 className="font-display text-lg font-extrabold text-[#0F172A] mt-0.5">
                  {profileForm.name || store.name}
                </h3>
                <div className="text-xs text-[#475569] font-mono">{profileForm.phone}</div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="rounded-lg bg-[#F5F8F8] border border-[#E5E7EB] p-2.5">
                  <div className="text-ink-400 font-semibold">Form 20</div>
                  <div className="font-mono font-bold text-[#0F172A] break-all">{profileForm.form20Number}</div>
                  <div className="text-[10px] text-ink-500">Thru {profileForm.form20ValidUpto}</div>
                </div>
                <div className="rounded-lg bg-[#F5F8F8] border border-[#E5E7EB] p-2.5">
                  <div className="text-ink-400 font-semibold">Form 21</div>
                  <div className="font-mono font-bold text-[#0F172A] break-all">{profileForm.form21Number}</div>
                  <div className="text-[10px] text-ink-500">Thru {profileForm.form21ValidUpto}</div>
                </div>
              </div>
              <div className="rounded-xl bg-[#F5F8F8] border border-[#E5E7EB] p-3 flex items-center gap-3">
                <img
                  src={store.pharmacist.photoUrl}
                  alt={profileForm.pharmacistName}
                  className="w-11 h-12 rounded-lg object-cover object-top border border-[#E5E7EB]"
                />
                <div className="text-xs min-w-0">
                  <div className="font-bold text-[#0F172A] flex items-center gap-1 truncate">
                    <Award className="w-3.5 h-3.5 text-[#0A5C61] shrink-0" />
                    {profileForm.pharmacistName}
                  </div>
                  <div className="font-mono text-[11px] font-semibold text-[#0A5C61]">
                    {profileForm.uppcId}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Printable A4/A5 Counter QR Poster */}
      {tab === 'qr' && (
        <div className="space-y-5">
          <div className="no-print rounded-2xl bg-white border border-[#E5E7EB] shadow-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-extrabold text-[#0F172A]">
                Printable A4 / A5 Counter QR Standee
              </h2>
              <p className="text-xs text-[#475569]">
                Displays store name, Form 20/21 licence numbers, readable URL &amp; high-res QR code.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex p-0.5 rounded-xl bg-ink-100 border border-[#E5E7EB] text-xs font-semibold">
                {['A4', 'A5'].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setPosterSize(s)}
                    className={`px-3.5 py-1.5 rounded-lg transition-colors ${
                      posterSize === s ? 'bg-[#0A5C61] text-white' : 'text-ink-600 hover:text-ink-900'
                    }`}
                  >
                    {s} Standee
                  </button>
                ))}
              </div>
              <ProgressButton
                state={qrBtnState}
                progress={qrBtnProgress}
                idleLabel={`Download / Print ${posterSize} QR`}
                loadingLabel="Rendering Print View…"
                successLabel="Ready to Print"
                icon={Printer}
                onClick={runQrPrintFlow}
              />
            </div>
          </div>

          <QrStandeeCard store={store} size={posterSize} />
        </div>
      )}
    </main>
  )
}
