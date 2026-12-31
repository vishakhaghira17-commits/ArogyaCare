import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts'
import {
  UploadCloud,
  FileSpreadsheet,
  Download,
  Zap,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Search,
  Lock,
  LogOut,
  QrCode,
  Printer,
  History,
  Award,
  BarChart3,
  Package,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Save,
  Smartphone,
  Mail,
  Camera,
  ImagePlus,
  ChevronDown,
  Trash2,
  Info,
} from 'lucide-react'
import { compressImageToDataUrl } from '../context/StoreProfileContext'
import { useLanguage } from '../context/LanguageContext'
import {
  STATUS_META,
  CATEGORIES,
  formatDisplayDate,
  formatINR,
} from '../data/medicines'
import {
  TARGET_FIELDS,
  parseCsvFile,
  validateMappedRows,
  generate5000RealisticRows,
  exportInventoryToCsv,
  daysUntilExpiry,
} from '../utils/csvPipeline'
import { SmartInsightBar } from '../components/SmartInsightBar'
import {
  RollingNumber,
  ProgressButton,
  HoldToConfirmButton,
  ToggleSquash,
} from '../components/MotionPrimitives'
import { QrStandeeCard, QrPrintPortal } from '../components/QrPosterModal'

const TABS = [
  { id: 'upload', label: 'Upload Stock (CSV)', icon: UploadCloud },
  { id: 'analytics', label: 'Offline Shop Analytics', icon: BarChart3 },
  { id: 'stock', label: 'Quick-Edit Stock', icon: Package },
  { id: 'profile', label: 'Licence & Pharmacist Photo', icon: Award },
  { id: 'logs', label: 'Audit Logs & Backup', icon: History },
]

export function Admin({
  store,
  onUpdateStore,
  medicines = [],
  onUpdateMedicine,
  onCommitImport,
  auditLog = [],
  lastUploadStats,
  onResetDemo,
  onNotify,
}) {
  const { t } = useLanguage()
  const [authed, setAuthed] = useState(() => {
    try { return sessionStorage.getItem('arogyacare_admin_auth') === '1' } catch { return false }
  })
  const [loginMode, setLoginMode] = useState('otp')
  const [loginPhone, setLoginPhone] = useState('9839044210')
  const [loginEmail, setLoginEmail] = useState('owner@arogyacarepharmacy.in')

  const [activeTab, setActiveTab] = useState('upload')
  const [qrOpen, setQrOpen] = useState(false)
  const [posterSize, setPosterSize] = useState('A4')

  // CSV Upload & Data Quality Checker State
  const fileInputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [fileError, setFileError] = useState('')
  const [staged, setStaged] = useState(null) // { fileName, headers, rows, mapping }
  const [loadedBanner, setLoadedBanner] = useState('')
  const [importState, setImportState] = useState('idle')
  const [importProgress, setImportProgress] = useState(0)

  // Analytics Cross-Filters
  const [anCategory, setAnCategory] = useState('All')
  const [anSchedule, setAnSchedule] = useState('All')
  const [anStatus, setAnStatus] = useState('All')
  const [expiryOnly, setExpiryOnly] = useState(false)

  // Quick-Edit Stock State
  const [stockSearch, setStockSearch] = useState('')
  const [stockPage, setStockPage] = useState(1)
  const stockPageSize = 15

  // Profile Editor State + Photo / Licence Scan Uploads
  const photoInputRef = useRef(null)
  const form20InputRef = useRef(null)
  const form21InputRef = useRef(null)
  const [photoError, setPhotoError] = useState('')
  const [scansOpen, setScansOpen] = useState(false)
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

  const handleImageUpload = async (file, target) => {
    setPhotoError('')
    if (!file) return
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setPhotoError('Please choose a PNG, JPG, or WebP image (PDFs and non-image files are not supported here).')
      return
    }
    try {
      const dataUrl = await compressImageToDataUrl(file, 360, 0.8)
      if (target === 'pharmacist') {
        onUpdateStore?.({ pharmacistPhoto: dataUrl })
        onNotify?.('Pharmacist photo compressed & saved everywhere!')
      } else if (target === 'form20') {
        onUpdateStore?.({ form20Scan: dataUrl })
        onNotify?.('Form 20 scan preview updated!')
      } else if (target === 'form21') {
        onUpdateStore?.({ form21Scan: dataUrl })
        onNotify?.('Form 21 scan preview updated!')
      }
    } catch {
      setPhotoError('Could not process that image. Please try another JPG, PNG, or WebP file.')
    }
  }

  useEffect(() => {
    setStockPage(1)
  }, [stockSearch])

  const enterAdmin = () => {
    setAuthed(true)
    try { sessionStorage.setItem('arogyacare_admin_auth', '1') } catch { /* ignore */ }
    onNotify?.('Signed in to Owner Admin Panel (Demo Mode)')
  }

  const logout = () => {
    setAuthed(false)
    try { sessionStorage.removeItem('arogyacare_admin_auth') } catch { /* ignore */ }
  }

  // Handle dropped or picked CSV file
  const handleFile = async (file) => {
    setFileError('')
    if (!file) return
    const lower = file.name.toLowerCase()
    if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
      setFileError('Excel file detected — please export/save as "CSV UTF-8" from Excel and upload here.')
      return
    }
    if (!lower.endsWith('.csv')) {
      setFileError('Unsupported file format. Please upload a .csv file exported from Marg ERP, RetailGraph, Busy, or Tally.')
      return
    }
    try {
      const parsed = await parseCsvFile(file)
      setStaged(parsed)
      setImportState('idle')
      onNotify?.(`Parsed ${parsed.rows.length} rows from ${parsed.fileName}`)
    } catch {
      setFileError('Could not read CSV file. Please verify it is valid UTF-8 comma-separated text.')
    }
  }

  const handleStress5000 = () => {
    setFileError('')
    setLoadedBanner('')
    const generated = generate5000RealisticRows(5000)
    // Route straight through the exact same sanitization + Data Quality Checker preview screen!
    setStaged(generated)
    setImportState('idle')
    onNotify?.('Prepared 5,000 rows: 4,975 clean ready & 25 flagged errors caught — review below to import.')
  }

  const validation = useMemo(() => {
    if (!staged) return null
    return validateMappedRows(staged.rows, staged.mapping)
  }, [staged])

  const handleConfirmImport = () => {
    if (!validation || validation.cleanRows.length === 0) return
    setImportState('loading')
    setImportProgress(25)
    window.setTimeout(() => setImportProgress(68), 180)
    window.setTimeout(() => {
      onCommitImport?.(validation.cleanRows, {
        fileName: staged.fileName,
        erp: 'Marg ERP 9+',
        badSkipped: validation.issues.length,
        updatedBy: `${store.pharmacist.name} (${store.pharmacist.uppcId})`,
      })
      setImportProgress(100)
      setImportState('success')
      const msg = `Imported ${validation.cleanRows.length.toLocaleString('en-IN')} clean SKUs (${validation.issues.length} flagged row${validation.issues.length === 1 ? '' : 's'} skipped) — active across Analytics, Catalog & Homepage`
      setLoadedBanner(msg)
      onNotify?.(msg)
      window.setTimeout(() => {
        setImportState('idle')
        setImportProgress(0)
        setStaged(null)
      }, 1500)
    }, 450)
  }

  // Cross-filtered analytics subset
  const analyticsMeds = useMemo(() => {
    return medicines.filter((m) => {
      if (anCategory !== 'All' && m.category !== anCategory) return false
      if (anSchedule !== 'All' && m.schedule !== anSchedule) return false
      if (anStatus !== 'All' && m.status !== anStatus) return false
      if (expiryOnly) {
        const d = daysUntilExpiry(m.expiry || m.expiryDate)
        if (d < -30 || d > 90) return false
      }
      return true
    })
  }, [medicines, anCategory, anSchedule, anStatus, expiryOnly])

  const analyticsKpis = useMemo(() => {
    const rev = analyticsMeds.reduce((s, m) => s + (m.monthlyOfflineRevenue || 0), 0)
    const margin = analyticsMeds.reduce((s, m) => s + (m.monthlyGrossMargin || 0), 0)
    const reorder = analyticsMeds.filter((m) => m.status !== 'in_stock').length
    const avgBelow =
      analyticsMeds.length > 0
        ? analyticsMeds.reduce((s, m) => s + (m.mrp > 0 ? ((m.mrp - m.ptc) / m.mrp) * 100 : 0), 0) / analyticsMeds.length
        : 0
    return {
      revenue: Math.round(rev),
      margin: Math.round(margin),
      marginPct: rev > 0 ? ((margin / rev) * 100).toFixed(1) : '0.0',
      tracked: analyticsMeds.length,
      reorder,
      avgBelow: avgBelow.toFixed(1),
    }
  }, [analyticsMeds])

  // Recharts datasets
  const categoryChartData = useMemo(() => {
    const map = {}
    analyticsMeds.forEach((m) => {
      const c = m.category || 'Other'
      if (!map[c]) {
        map[c] = { name: c.split(' ')[0], revenue: 0, margin: 0, inStock: 0, low: 0, out: 0 }
      }
      map[c].revenue += Math.round(m.monthlyOfflineRevenue || 0)
      map[c].margin += Math.round(m.monthlyGrossMargin || 0)
      if (m.status === 'in_stock') map[c].inStock += 1
      else if (m.status === 'low_stock') map[c].low += 1
      else map[c].out += 1
    })
    return Object.values(map).slice(0, 8)
  }, [analyticsMeds])

  const rxVsOtcData = useMemo(() => {
    let rxUnits = 0
    let otcUnits = 0
    analyticsMeds.forEach((m) => {
      const u = m.unitsSold30d || 0
      if (m.schedule === 'OTC') otcUnits += u
      else rxUnits += u
    })
    return [
      { name: 'Rx (Sch H / H1)', value: rxUnits, color: '#0F5C59' },
      { name: 'OTC / Wellness', value: otcUnits, color: '#0D9488' },
    ]
  }, [analyticsMeds])

  const topSellersData = useMemo(() => {
    return [...analyticsMeds]
      .sort((a, b) => (b.unitsSold30d || 0) - (a.unitsSold30d || 0))
      .slice(0, 6)
      .map((m) => ({
        name: m.brand.slice(0, 14),
        units: m.unitsSold30d || 0,
      }))
  }, [analyticsMeds])

  const restockRows = useMemo(() => {
    return [...analyticsMeds]
      .sort((a, b) => (a.qty ?? 0) - (b.qty ?? 0))
      .slice(0, 12)
  }, [analyticsMeds])

  // Quick-Edit Stock Filtered
  const stockFiltered = useMemo(() => {
    const q = stockSearch.trim().toLowerCase()
    if (!q) return medicines
    return medicines.filter(
      (m) =>
        m.brand.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q) ||
        m.genericSalt.toLowerCase().includes(q) ||
        m.manufacturer.toLowerCase().includes(q)
    )
  }, [medicines, stockSearch])

  const stockTotalPages = Math.max(1, Math.ceil(stockFiltered.length / stockPageSize))
  const safeStockPage = Math.min(stockPage, stockTotalPages)
  const stockSlice = stockFiltered.slice((safeStockPage - 1) * stockPageSize, safeStockPage * stockPageSize)

  const handleAlertFilter = (key) => {
    if (key === 'expiry') {
      setExpiryOnly(true)
      setAnStatus('All')
    } else if (key === 'out_of_stock' || key === 'low_stock') {
      setExpiryOnly(false)
      setAnStatus(key)
    } else {
      setActiveTab('logs')
    }
  }

  // Mock Owner Login Gate
  if (!authed) {
    return (
      <main className="min-h-[82vh] bg-[#F8FAFC] flex items-center justify-center p-4">
        <div className="w-full max-w-[440px] rounded-3xl bg-white border border-slate-200 shadow-card p-6 sm:p-8 space-y-5">
          <div className="text-center space-y-2">
            <span className="w-12 h-12 rounded-2xl bg-[#F0FDFA] border border-[#99F6E4] text-[#0F5C59] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </span>
            <h1 className="font-display text-2xl font-extrabold text-[#0F172A]">
              Owner Admin Panel
            </h1>
            <p className="text-xs text-slate-600">
              {store.name} • {store.fsdaOrderRef}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs font-bold">
            <button
              type="button"
              onClick={() => setLoginMode('otp')}
              className={`py-1.5 rounded-lg inline-flex items-center justify-center gap-1.5 ${loginMode === 'otp' ? 'bg-white shadow-sm text-[#0F5C59]' : 'text-slate-600'}`}
            >
              <Smartphone className="w-3.5 h-3.5" /> Mobile OTP
            </button>
            <button
              type="button"
              onClick={() => setLoginMode('email')}
              className={`py-1.5 rounded-lg inline-flex items-center justify-center gap-1.5 ${loginMode === 'email' ? 'bg-white shadow-sm text-[#0F5C59]' : 'text-slate-600'}`}
            >
              <Mail className="w-3.5 h-3.5" /> Email
            </button>
          </div>

          {loginMode === 'otp' ? (
            <input
              type="text"
              value={loginPhone}
              onChange={(e) => setLoginPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 font-mono text-sm"
              placeholder="Registered mobile"
            />
          ) : (
            <input
              type="email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              placeholder="Owner email"
            />
          )}

          <button
            type="button"
            onClick={enterAdmin}
            className="w-full py-2.5 rounded-xl bg-[#0F5C59] hover:bg-[#0D9488] text-white text-sm font-bold transition-colors cursor-pointer"
          >
            Demo Enter (No Password Required)
          </button>
          <p className="text-[11px] text-slate-500 text-center">
            Demo prototype gate for pharmacy owners &amp; competition judges.
          </p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#F8FAFC] pb-14">
      {/* Top Calm Owner Bar */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#0D9488]">
              <ShieldCheck className="w-3.5 h-3.5" />
              {store.fsdaOrderRef} • Owner Data Analyst Suite
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-0.5">
              {store.name} — Admin Panel
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setQrOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F5C59] hover:bg-[#0D9488] text-white text-xs font-bold cursor-pointer"
            >
              <QrCode className="w-4 h-4" />
              <span>QR Poster PDF</span>
            </button>
            <button
              type="button"
              onClick={() => exportInventoryToCsv(medicines)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:border-[#0D9488] text-xs font-bold text-slate-700 cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#0D9488]" />
              <span>Export Stock (.csv)</span>
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 text-xs font-bold text-slate-600 hover:text-rose-700 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* 5 Clean Tabs */}
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto no-scrollbar">
          {TABS.map((tb) => {
            const Icon = tb.icon
            const active = activeTab === tb.id
            return (
              <button
                key={tb.id}
                type="button"
                onClick={() => setActiveTab(tb.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-3 text-xs sm:text-[13px] font-bold border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'border-[#0D9488] text-[#0F5C59]'
                    : 'border-transparent text-slate-500 hover:text-[#0F172A]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tb.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Expandable Inline QR Poster Panel */}
      {qrOpen && (
        <>
          <QrPrintPortal store={store} size={posterSize} posterLang="both" />
          <div className="no-print max-w-[1360px] mx-auto px-4 sm:px-6 pt-6">
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-extrabold text-[#0F172A]">Printable Counter QR Standee</div>
                <div className="flex items-center gap-2">
                  {['A4', 'A5'].map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setPosterSize(sz)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold border cursor-pointer ${posterSize === sz ? 'bg-[#0F5C59] text-white border-[#0F5C59]' : 'bg-white border-slate-200'}`}
                    >
                      {sz}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F172A] text-white text-xs font-bold cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print / Save PDF
                  </button>
                </div>
              </div>
              <QrStandeeCard store={store} size={posterSize} />
            </div>
          </div>
        </>
      )}

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* TAB 1: Upload Stock (CSV) — Real Upload Clearly Separated From Demo Shortcuts */}
        {activeTab === 'upload' && (
          <div className="space-y-5">
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 sm:p-6 space-y-5">
              {/* Clean Header + Auto-Safety Check Pill */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-extrabold text-[#0F172A]">
                    Upload Inventory Spreadsheet (.csv)
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5 max-w-2xl">
                    Upload an exported CSV file from Marg ERP 9+, RetailGraph, Busy, or Tally to refresh counter stock and analytics.
                  </p>
                </div>

                <span
                  title="Strips leading = + - @ \t \r and HTML/script tags to prevent spreadsheet formula injection."
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F0FDFA] border border-[#99F6E4] text-[#0F5C59] text-[11px] font-bold self-start shrink-0 cursor-help"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0D9488]" />
                  <span>Auto-Safety Check On</span>
                  <Info className="w-3 h-3 text-[#0D9488]/80" />
                </span>
              </div>

              {/* TOP (Main Action): Big Dashed Upload Drop Zone ONLY */}
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setIsDragging(false)
                  handleFile(e.dataTransfer.files?.[0])
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`rounded-2xl border-2 border-dashed p-9 sm:p-10 text-center transition-colors cursor-pointer ${
                  isDragging
                    ? 'border-[#0D9488] bg-[#F0FDFA]'
                    : 'border-slate-300 bg-slate-50/70 hover:border-[#0D9488] hover:bg-[#F0FDFA]/40'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={(e) => handleFile(e.target.files?.[0])}
                  className="hidden"
                />
                <FileSpreadsheet className="w-10 h-10 text-[#0D9488] mx-auto mb-2.5" />
                <div className="font-display text-sm sm:text-base font-extrabold text-[#0F172A]">
                  Drop your .csv spreadsheet here — or click to browse
                </div>
                <div className="text-xs text-slate-500 mt-1">
                  After selecting a file, your rows are checked automatically before anything saves.
                </div>
              </div>

              {loadedBanner && (
                <div className="rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] px-4 py-3 text-xs text-[#15803D] font-semibold flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{loadedBanner}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('analytics')}
                    className="text-[11px] font-bold underline whitespace-nowrap self-start sm:self-auto cursor-pointer"
                  >
                    Open Analytics →
                  </button>
                </div>
              )}

              {medicines.length > 1500 && (
                <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] px-4 py-2 text-[11px] text-[#1E40AF]">
                  Active session mode: all <strong>{medicines.length.toLocaleString('en-IN')}</strong> rows are live across Analytics, Quick-Edit Stock, Audit Table, Export CSV &amp; Homepage. Browser refresh restores the saved 22 demo rows (storage quota protection).
                </div>
              )}

              {fileError && (
                <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-3 text-xs text-[#991B1B] font-semibold flex items-center gap-2">
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>{fileError}</span>
                </div>
              )}

              {/* BOTTOM (Separate Subtle Evaluation Box — Zero Competing Primary CTA) */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mt-4 space-y-3">
                <div className="text-xs font-extrabold text-slate-700">
                  No spreadsheet handy? Try a demo test (optional)
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="rounded-xl bg-white border border-slate-200 p-3 flex flex-col justify-between gap-2">
                    <a
                      href="/samples/marg_erp_sample_clean.csv"
                      download
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#0D9488] bg-white hover:bg-[#F0FDFA] text-[#0F5C59] text-xs font-bold transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Clean Sample (.csv)</span>
                    </a>
                    <p className="text-[11px] text-slate-500 leading-snug">
                      Saves 22 valid rows (0 errors). Drop it above to test a normal upload.
                    </p>
                  </div>

                  <div className="rounded-xl bg-white border border-slate-200 p-3 flex flex-col justify-between gap-2">
                    <a
                      href="/samples/marg_erp_sample_with_errors.csv"
                      download
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#D97706] bg-white hover:bg-[#FFFBEB] text-[#92400E] text-xs font-bold transition-colors"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Download Error-Test File (.csv)</span>
                    </a>
                    <p className="text-[11px] text-slate-500 leading-snug">
                      Saves 12 rows with 5 deliberate mistakes so you can see the checker block them.
                    </p>
                  </div>

                  <div className="rounded-xl bg-white border border-slate-200 p-3 flex flex-col justify-between gap-2">
                    <button
                      type="button"
                      onClick={handleStress5000}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-400 bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5 text-slate-700" />
                      <span>Load 5,000 Demo Rows (25 Errors)</span>
                    </button>
                    <p className="text-[11px] text-slate-500 leading-snug">
                      No file needed · shows 4,975 clean + 25 flagged errors
                    </p>
                  </div>
                </div>

                <p className="text-[10.5px] text-slate-500">
                  Demo shortcuts are included for project evaluation; in a real store deployment, only the upload box above would appear.
                </p>
              </div>

              {/* Column Mapping Preview + Automated Data Quality Checker */}
              {staged && validation && (
                <div className="space-y-4 pt-2 border-t border-slate-200">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-bold text-[#0F172A]">
                      File: <span className="font-mono text-[#0F5C59]">{staged.fileName}</span> ({staged.rows.length} rows parsed)
                    </div>
                    <div className="flex items-center gap-2 text-xs font-mono font-bold">
                      <span className="px-2.5 py-1 rounded-full bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D]">
                        {validation.cleanRows.length.toLocaleString('en-IN')} Ready
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B]">
                        {validation.issues.length.toLocaleString('en-IN')} Issues Found
                      </span>
                    </div>
                  </div>

                  {/* Mapping Overrides */}
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Column Mapping Preview (Auto-Matched)
                      </div>
                      <span className="text-[11px] text-slate-500">
                        If a box shows <code className="font-mono text-slate-700">-- unmapped --</code>, click it to match your file&apos;s column name.
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 text-xs">
                      {TARGET_FIELDS.slice(0, 10).map((f) => (
                        <label key={f.key} className="space-y-1">
                          <span className="text-[10.5px] font-semibold text-slate-600">{f.label}</span>
                          <select
                            value={staged.mapping[f.key] || ''}
                            onChange={(e) =>
                              setStaged((prev) => ({
                                ...prev,
                                mapping: { ...prev.mapping, [f.key]: e.target.value },
                              }))
                            }
                            className="w-full px-2 py-1 rounded-lg border border-slate-200 bg-white font-mono text-[11px]"
                          >
                            <option value="">— unmapped —</option>
                            {staged.headers.map((h) => (
                              <option key={h} value={h}>{h}</option>
                            ))}
                          </select>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Issues Table */}
                  {validation.issues.length > 0 && (
                    <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2]/60 overflow-hidden">
                      <div className="px-4 py-2 bg-[#FEE2E2] text-[#991B1B] text-xs font-extrabold flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4" />
                        Flagged Rows (Will be safely skipped before updating inventory)
                      </div>
                      <div className="overflow-x-auto max-h-56">
                        <table className="w-full text-left text-[11.5px]">
                          <thead className="bg-white/80 text-slate-500 font-bold border-b border-rose-100">
                            <tr>
                              <th className="py-2 px-3">Row #</th>
                              <th className="py-2 px-3">SKU</th>
                              <th className="py-2 px-3">Medicine</th>
                              <th className="py-2 px-3">Reason(s)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-rose-100">
                            {validation.issues.slice(0, 50).map((iss, i) => (
                              <tr key={`${iss.rowNum}-${i}`}>
                                <td className="py-2 px-3 font-mono font-bold text-[#991B1B]">{iss.rowNum}</td>
                                <td className="py-2 px-3 font-mono text-slate-600">{iss.sku}</td>
                                <td className="py-2 px-3 font-semibold text-[#0F172A]">{iss.brand}</td>
                                <td className="py-2 px-3 text-[#991B1B]">{iss.reasons.join(' • ')}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Confirm / Cancel */}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {validation.cleanRows.length === 0 ? (
                      <button
                        type="button"
                        disabled
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-slate-200 text-slate-500 text-xs font-bold cursor-not-allowed"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Import 0 Clean Rows</span>
                      </button>
                    ) : (
                      <ProgressButton
                        state={importState}
                        progress={importProgress}
                        idleLabel={`Import ${validation.cleanRows.length.toLocaleString('en-IN')} Clean Rows`}
                        loadingLabel="Checking & Importing…"
                        successLabel="Imported Cleanly!"
                        icon={CheckCircle2}
                        onClick={handleConfirmImport}
                        className="px-5 py-2.5 rounded-xl text-xs font-bold"
                      />
                    )}
                    {validation.issues.length > 0 && (
                      <span className="text-xs text-slate-500 font-medium">
                        {validation.issues.length} flagged row{validation.issues.length === 1 ? '' : 's'} will be skipped
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setStaged(null)}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      Cancel (Make No Changes)
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Offline Shop Analytics (Recharts + Owner SmartInsightBar) */}
        {activeTab === 'analytics' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-[11px] font-bold">
                Offline Walk-In Counter Only (Marg ERP Ledger) • Zero Online Sales • Sample Demo Data
              </span>
              {(anCategory !== 'All' || anSchedule !== 'All' || anStatus !== 'All' || expiryOnly) && (
                <button
                  type="button"
                  onClick={() => { setAnCategory('All'); setAnSchedule('All'); setAnStatus('All'); setExpiryOnly(false) }}
                  className="text-xs font-bold text-[#0F5C59] hover:underline cursor-pointer"
                >
                  Clear analytics filters ×
                </button>
              )}
            </div>

            <SmartInsightBar
              variant="owner"
              medicines={medicines}
              lastUploadStats={lastUploadStats}
              onFilterSelect={handleAlertFilter}
            />

            {/* Cross-Filtering Controls */}
            <div className="rounded-2xl bg-white border border-slate-200 p-3.5 flex flex-wrap items-center gap-2.5 text-xs">
              <select
                value={anCategory}
                onChange={(e) => setAnCategory(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 font-semibold"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>

              <div className="inline-flex gap-1 bg-slate-100 p-0.5 rounded-lg">
                {['All', 'OTC', 'Sch H', 'Sch H1'].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setAnSchedule(s)}
                    className={`px-2.5 py-1 rounded-md font-bold cursor-pointer ${anSchedule === s ? 'bg-white text-[#0F5C59] shadow-sm' : 'text-slate-600'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <div className="inline-flex gap-1 bg-slate-100 p-0.5 rounded-lg">
                {[
                  { id: 'All', label: 'All Status' },
                  { id: 'in_stock', label: 'In Stock' },
                  { id: 'low_stock', label: 'Low' },
                  { id: 'out_of_stock', label: 'Out' },
                ].map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => { setExpiryOnly(false); setAnStatus(st.id) }}
                    className={`px-2.5 py-1 rounded-md font-bold cursor-pointer ${anStatus === st.id && !expiryOnly ? 'bg-white text-[#0F5C59] shadow-sm' : 'text-slate-600'}`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 5 Crisp KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
              {[
                { label: 'Offline Revenue (30d)', val: formatINR(analyticsKpis.revenue).replace('.00', ''), sub: 'Walk-in counter ledger' },
                { label: 'Est. Gross Counter Margin', val: `${formatINR(analyticsKpis.margin).replace('.00', '')} (${analyticsKpis.marginPct}%)`, sub: 'Before GST, rent, staff & power' },
                { label: 'Medicines Tracked', val: analyticsKpis.tracked.toLocaleString('en-IN'), sub: 'Active filtered SKUs' },
                { label: 'Reorder Needed', val: analyticsKpis.reorder.toLocaleString('en-IN'), sub: 'Low + Out-of-stock SKUs' },
                { label: 'Avg % Below MRP', val: `${analyticsKpis.avgBelow}%`, sub: 'PTC vs. statutory MRP' },
              ].map((k) => (
                <div key={k.label} className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-slate-500">{k.label}</div>
                  <div className="font-mono text-lg sm:text-xl font-extrabold text-[#0F172A] mt-1 tnum">{k.val}</div>
                  <div className="text-[10px] text-slate-400 mt-1">{k.sub}</div>
                </div>
              ))}
            </div>

            {/* 4 Responsive Recharts Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                <h3 className="font-display text-sm font-extrabold text-[#0F172A] mb-3">
                  Offline Revenue vs. Gross Margin by Category (₹)
                </h3>
                <div className="h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip formatter={(v) => formatINR(v)} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Bar dataKey="revenue" name="Revenue" fill="#0F5C59" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="margin" name="Gross Margin" fill="#0D9488" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                <h3 className="font-display text-sm font-extrabold text-[#0F172A] mb-3">
                  Stock Health by Category
                </h3>
                <div className="h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Bar dataKey="inStock" stackId="a" name="In Stock" fill="#16A34A" />
                      <Bar dataKey="low" stackId="a" name="Low Stock" fill="#F59E0B" />
                      <Bar dataKey="out" stackId="a" name="Out of Stock" fill="#DC2626" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                <h3 className="font-display text-sm font-extrabold text-[#0F172A] mb-3">
                  Rx vs. OTC Share by Units Sold (30d)
                </h3>
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={rxVsOtcData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={88}
                        paddingAngle={3}
                      >
                        {rxVsOtcData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
                <h3 className="font-display text-sm font-extrabold text-[#0F172A] mb-3">
                  Top 6 Offline Walk-In Sellers (Units)
                </h3>
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topSellersData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis type="number" tick={{ fontSize: 10 }} />
                      <YAxis dataKey="name" type="category" width={92} tick={{ fontSize: 10 }} />
                      <Tooltip />
                      <Bar dataKey="units" name="Units Sold" fill="#1D4ED8" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Restock Priority Table */}
            <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 font-display text-sm font-extrabold text-[#0F172A]">
                Restock Priority Table (Lowest Qty First)
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[680px]">
                  <thead className="bg-slate-50/70 text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="py-2 px-3">Medicine</th>
                      <th className="py-2 px-3">Category</th>
                      <th className="py-2 px-3">Expiry</th>
                      <th className="py-2 px-3 text-right">Stock Qty</th>
                      <th className="py-2 px-3 text-right">Reorder Lvl</th>
                      <th className="py-2 px-3">Priority</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {restockRows.map((m) => (
                      <tr key={m.id}>
                        <td className="py-2 px-3 font-semibold text-[#0F172A]">{m.brand}</td>
                        <td className="py-2 px-3 text-slate-600">{m.category}</td>
                        <td className="py-2 px-3 font-mono text-slate-600">{m.expiry || m.expiryDate}</td>
                        <td className="py-2 px-3 text-right font-mono font-bold tnum">{m.qty}</td>
                        <td className="py-2 px-3 text-right font-mono text-slate-500 tnum">{m.reorderLevel}</td>
                        <td className="py-2 px-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            m.status === 'out_of_stock'
                              ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                              : m.status === 'low_stock'
                                ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
                                : 'bg-[#F0FDF4] border-[#BBF7D0] text-[#15803D]'
                          }`}>
                            {m.status === 'out_of_stock' ? 'Reorder Now' : m.status === 'low_stock' ? 'Low' : 'Healthy'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <p className="text-[11px] text-slate-500">
              Note: Sample offline walk-in counter figures are for demonstration only and gross margin excludes GST, rent, staff salaries, electricity, and cold-chain operating expenses.
            </p>
          </div>
        )}

        {/* TAB 3: Quick-Edit Stock */}
        {activeTab === 'stock' && (
          <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={stockSearch}
                  onChange={(e) => setStockSearch(e.target.value)}
                  placeholder="Search SKU, brand, or salt…"
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-[#0D9488]"
                />
              </div>
              <div title="Undoes test uploads and edits">
                <HoldToConfirmButton
                  label="Press & Hold to Restore 22 Demo Items"
                  holdingLabel="Restoring…"
                  confirmedLabel="Restored!"
                  icon={RotateCcw}
                  variant="danger"
                  durationMs={900}
                  onConfirm={() => {
                    onResetDemo?.()
                    setLoadedBanner('')
                    onNotify?.('Inventory & audit log restored to default 22 demo SKUs.')
                  }}
                  className="px-3.5 py-2 text-xs"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[820px]">
                <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">SKU / Medicine</th>
                    <th className="py-2.5 px-3">PTR (₹)</th>
                    <th className="py-2.5 px-3">PTC (₹)</th>
                    <th className="py-2.5 px-3">Stock Qty</th>
                    <th className="py-2.5 px-3">Stock Status (3-State)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stockSlice.map((m) => (
                    <tr key={m.id}>
                      <td className="py-2.5 px-3">
                        <div className="font-mono text-[10px] text-slate-400">{m.id}</div>
                        <div className="font-semibold text-[#0F172A]">{m.brand}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          key={`${m.id}-ptr-${m.ptr}`}
                          type="number"
                          step="0.01"
                          defaultValue={Number(m.ptr).toFixed(2)}
                          onBlur={(e) => {
                            const val = Number(e.target.value)
                            if (Number.isFinite(val) && val > 0) {
                              onUpdateMedicine?.(m.id, { ptr: Number(val.toFixed(2)) })
                            }
                          }}
                          className="w-24 px-2 py-1 rounded-lg border border-slate-200 font-mono text-xs tabular-nums"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          key={`${m.id}-ptc-${m.ptc}`}
                          type="number"
                          step="0.01"
                          defaultValue={Number(m.ptc).toFixed(2)}
                          onBlur={(e) => {
                            const val = Number(e.target.value)
                            if (Number.isFinite(val) && val > 0) {
                              onUpdateMedicine?.(m.id, { ptc: Number(val.toFixed(2)) })
                            }
                          }}
                          className="w-24 px-2 py-1 rounded-lg border border-slate-200 font-mono text-xs tabular-nums"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          key={`${m.id}-qty-${m.qty}`}
                          type="number"
                          defaultValue={m.qty}
                          onBlur={(e) => {
                            const nextQty = Math.max(0, Number(e.target.value) || 0)
                            onUpdateMedicine?.(m.id, {
                              qty: nextQty,
                              stockQty: nextQty,
                              status: nextQty === 0 ? 'out_of_stock' : nextQty <= (m.reorderLevel || 20) ? 'low_stock' : 'in_stock',
                            })
                          }}
                          className="w-20 px-2 py-1 rounded-lg border border-slate-200 font-mono text-xs tabular-nums"
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 gap-0.5">
                          {[
                            { id: 'in_stock', label: 'In Stock', active: 'bg-[#16A34A] text-white' },
                            { id: 'low_stock', label: 'Low Stock', active: 'bg-[#D97706] text-white' },
                            { id: 'out_of_stock', label: 'Out of Stock', active: 'bg-[#DC2626] text-white' },
                          ].map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => {
                                const nextQty =
                                  opt.id === 'out_of_stock'
                                    ? 0
                                    : opt.id === 'low_stock'
                                      ? Math.min(Math.max(1, m.qty || 10), Math.max(5, (m.reorderLevel || 20) - 2))
                                      : Math.max(30, m.qty || 0)
                                onUpdateMedicine?.(m.id, {
                                  status: opt.id,
                                  qty: nextQty,
                                  stockQty: nextQty,
                                })
                              }}
                              className={`px-2 py-1 rounded-md text-[10.5px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                                m.status === opt.id ? opt.active : 'text-slate-600 hover:bg-white'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {stockTotalPages > 1 && (
              <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
                <span className="font-mono tnum">Page {safeStockPage} of {stockTotalPages}</span>
                <div className="inline-flex gap-1.5">
                  <button type="button" disabled={safeStockPage <= 1} onClick={() => setStockPage((p) => p - 1)} className="px-2.5 py-1 rounded-lg border bg-white disabled:opacity-40"><ChevronLeft className="w-3.5 h-3.5" /></button>
                  <button type="button" disabled={safeStockPage >= stockTotalPages} onClick={() => setStockPage((p) => p + 1)} className="px-2.5 py-1 rounded-lg border bg-white disabled:opacity-40"><ChevronRight className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Licence & Pharmacist Photo (with Real Client-Side Compressed Image Upload!) */}
        {activeTab === 'profile' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                {[
                  { key: 'name', label: 'Pharmacy Name' },
                  { key: 'phone', label: 'Counter Phone' },
                  { key: 'form20Number', label: 'Form 20 Number' },
                  { key: 'form20ValidUpto', label: 'Form 20 Valid Up To' },
                  { key: 'form21Number', label: 'Form 21 Number' },
                  { key: 'form21ValidUpto', label: 'Form 21 Valid Up To' },
                  { key: 'pharmacistName', label: 'Pharmacist Name' },
                  { key: 'uppcId', label: 'UPPC Registration ID' },
                ].map((f) => (
                  <label key={f.key} className="space-y-1">
                    <span className="font-bold text-slate-700">{f.label}</span>
                    <input
                      type="text"
                      value={profileForm[f.key]}
                      onChange={(e) => setProfileForm((p) => ({ ...p, [f.key]: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono text-xs focus:outline-none focus:border-[#0D9488]"
                    />
                  </label>
                ))}
                <div className="sm:col-span-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateStore?.({
                        name: profileForm.name,
                        phone: profileForm.phone,
                        form20Number: profileForm.form20Number,
                        form20ValidUpto: profileForm.form20ValidUpto,
                        form21Number: profileForm.form21Number,
                        form21ValidUpto: profileForm.form21ValidUpto,
                        pharmacist: {
                          ...store.pharmacist,
                          name: profileForm.pharmacistName,
                          uppcId: profileForm.uppcId,
                        },
                      })
                      onNotify?.('Saved — updated across Homepage, /location & QR Poster!')
                    }}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0F5C59] hover:bg-[#0D9488] text-white font-bold cursor-pointer"
                  >
                    <Save className="w-4 h-4" /> Save Changes
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl bg-[#F0FDFA] border border-[#99F6E4] p-5 flex flex-col gap-4">
                <div className="flex items-center gap-4">
                  <img
                    src={store.pharmacist.photoUrl}
                    alt={profileForm.pharmacistName}
                    className="w-20 h-24 rounded-xl object-cover object-top border-2 border-white shadow-sm bg-white shrink-0"
                  />
                  <div className="text-xs space-y-1 min-w-0">
                    <div className="font-bold text-[#0F5C59] uppercase text-[10px]">Live Preview</div>
                    <div className="font-display text-base font-extrabold text-[#0F172A] truncate">{profileForm.pharmacistName}</div>
                    <div className="font-mono font-bold text-[#0F5C59]">{profileForm.uppcId}</div>
                    <div className="font-mono text-[10.5px] text-slate-600 truncate">{profileForm.form20Number}</div>
                  </div>
                </div>

                {/* Pharmacist Photo Upload Control (Drag/Drop + Button + Canvas Compression) */}
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault()
                    handleImageUpload(e.dataTransfer.files?.[0], 'pharmacist')
                  }}
                  className="rounded-xl border border-dashed border-[#0D9488]/60 bg-white p-3.5 space-y-2.5"
                >
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/png, image/jpeg, image/webp"
                    onChange={(e) => handleImageUpload(e.target.files?.[0], 'pharmacist')}
                    className="hidden"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F5C59] hover:bg-[#0D9488] text-white text-xs font-bold cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>{t('uploadPhoto')}</span>
                    </button>
                    {store.pharmacistPhoto && (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateStore?.({ pharmacistPhoto: null })
                          onNotify?.('Reset to default pharmacist photo.')
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t('resetDefaultPhoto')}</span>
                      </button>
                    )}
                  </div>
                  <div className="text-[10.5px] text-slate-500">
                    {t('photoHint')}
                  </div>
                  {photoError && (
                    <div className="text-[11px] font-semibold text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-2.5 py-1.5">
                      {photoError}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Optional Collapsible Licence Scan Previews (Form 20 / Form 21) */}
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
              <button
                type="button"
                onClick={() => setScansOpen((o) => !o)}
                className="w-full px-5 py-3.5 flex items-center justify-between text-left text-xs font-extrabold text-[#0F172A] hover:bg-slate-50 cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <ImagePlus className="w-4 h-4 text-[#0D9488]" />
                  <span>{t('licenceScansOptional')}</span>
                </span>
                <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${scansOpen ? 'rotate-180' : ''}`} />
              </button>
              {scansOpen && (
                <div className="px-5 pb-5 pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { key: 'form20', label: 'Form 20 Scan Preview', value: store.form20Scan, ref: form20InputRef },
                    { key: 'form21', label: 'Form 21 Scan Preview', value: store.form21Scan, ref: form21InputRef },
                  ].map((sc) => (
                    <div key={sc.key} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
                      <div className="text-xs font-bold text-[#0F172A]">{sc.label}</div>
                      {sc.value ? (
                        <img src={sc.value} alt={sc.label} className="w-full h-32 object-cover rounded-lg border border-slate-200 bg-white" />
                      ) : (
                        <div className="w-full h-24 rounded-lg border border-dashed border-slate-300 bg-white flex items-center justify-center text-[11px] text-slate-400">
                          No scan uploaded
                        </div>
                      )}
                      <input
                        ref={sc.ref}
                        type="file"
                        accept="image/png, image/jpeg, image/webp"
                        onChange={(e) => handleImageUpload(e.target.files?.[0], sc.key)}
                        className="hidden"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => sc.ref.current?.click()}
                          className="px-3 py-1.5 rounded-lg bg-[#0F5C59] text-white text-[11px] font-bold cursor-pointer"
                        >
                          {t('uploadPhoto')}
                        </button>
                        {sc.value && (
                          <button
                            type="button"
                            onClick={() => onUpdateStore?.({ [`${sc.key}Scan`]: null })}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-600 cursor-pointer"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: Audit Logs & Backup */}
        {activeTab === 'logs' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-600">
                Download a live UTF-8 CSV backup of all <strong>{medicines.length}</strong> inventory records for Excel or Drug Inspector review.
              </div>
              <button
                type="button"
                onClick={() => exportInventoryToCsv(medicines)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F5C59] text-white text-xs font-bold cursor-pointer"
              >
                <Download className="w-4 h-4" /> Export Stock (.csv)
              </button>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 font-display text-sm font-extrabold text-[#0F172A]">
                Tamper-Evident Upload Audit Log
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[680px]">
                  <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">Date &amp; Time</th>
                      <th className="py-2.5 px-3">File Name</th>
                      <th className="py-2.5 px-3 text-right">Clean Rows</th>
                      <th className="py-2.5 px-3 text-right">Skipped</th>
                      <th className="py-2.5 px-3">Updated By</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auditLog.map((row) => (
                      <tr key={row.id}>
                        <td className="py-2.5 px-3 font-mono text-[11px] tnum">{formatDisplayDate(row.timestamp)}</td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-[#0F5C59]">{row.fileName}</td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-[#15803D]">{row.skuCount}</td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-[#991B1B]">{row.skippedCount || 0}</td>
                        <td className="py-2.5 px-3 text-slate-700">
                          {/super[\s_-]*admin/i.test(String(row.updatedBy || ''))
                            ? 'Store Owner (Demo)'
                            : row.updatedBy}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
