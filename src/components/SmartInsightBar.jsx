import React from 'react'
import { AlertCircle, AlertTriangle, CalendarClock, Database, Phone, Info } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import { daysUntilExpiry } from '../utils/csvPipeline'

/**
 * Reusable bilingual SmartInsightBar.
 * - variant="patient": Strictly informational (ZERO profit/revenue figures on public pages!)
 * - variant="owner": Clickable action alerts for /admin analytics & restock filtering
 */
export function SmartInsightBar({
  medicines = [],
  counts = { total: 0, inStock: 0, lowStock: 0, outOfStock: 0 },
  store,
  variant = 'patient',
  lastUploadStats,
  onFilterSelect,
}) {
  const { lang } = useLanguage()

  if (variant === 'patient') {
    const out = counts.outOfStock || 0
    const low = counts.lowStock || 0
    const phone = store?.phone || '+91 522 401 8890'
    return (
      <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#92400E]">
        <div className="flex items-start sm:items-center gap-2 min-w-0">
          <Info className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5 sm:mt-0" />
          <span className="leading-snug">
            {lang === 'hi' ? (
              <>
                <strong>स्टॉक सूचना:</strong> {out} दवाइयाँ स्टॉक में नहीं हैं और {low} कम स्टॉक में हैं — आने से पहले उपलब्धता पुष्टि हेतु{' '}
                <strong className="font-mono">{phone}</strong> पर कॉल करें।
              </>
            ) : (
              <>
                <strong>Stock Update:</strong> {out} items out of stock &amp; {low} running low — call{' '}
                <strong className="font-mono">{phone}</strong> before visiting to confirm availability.
              </>
            )}
          </span>
        </div>
        <a
          href={`tel:${phone.replace(/\s+/g, '')}`}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#FCD34D] hover:bg-[#FEF3C7] text-[#92400E] font-bold whitespace-nowrap self-start sm:self-auto transition-colors shrink-0"
        >
          <Phone className="w-3 h-3" />
          <span>{lang === 'hi' ? 'कॉल करें' : 'Call Desk'}</span>
        </a>
      </div>
    )
  }

  // OWNER ACTION MODE (/admin)
  const outItems = medicines.filter((m) => m.status === 'out_of_stock')
  const lowItems = medicines.filter((m) => m.status === 'low_stock')
  const expiryItems = medicines.filter((m) => {
    const d = daysUntilExpiry(m.expiry || m.expiryDate)
    return d >= -30 && d <= 90
  })
  const skipped = lastUploadStats?.badSkipped || 0

  const alerts = [
    {
      key: 'out_of_stock',
      tone: 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]',
      icon: AlertCircle,
      label: lang === 'hi' ? 'गंभीर (रीऑर्डर)' : 'Critical',
      msg:
        outItems.length > 0
          ? `${outItems.length} out of stock: ${outItems.slice(0, 2).map((m) => m.brand).join(', ')}${outItems.length > 2 ? '…' : ''}`
          : 'Zero out-of-stock SKUs',
    },
    {
      key: 'low_stock',
      tone: 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]',
      icon: AlertTriangle,
      label: lang === 'hi' ? 'चेतावनी (कम स्टॉक)' : 'Warning',
      msg:
        lowItems.length > 0
          ? `${lowItems.length} low-stock items (~${Math.max(2, Math.round((lowItems[0]?.qty || 7) / Math.max(1, (lowItems[0]?.unitsSold30d || 30) / 30)))}d left)`
          : 'All SKUs above reorder level',
    },
    {
      key: 'expiry',
      tone: 'bg-[#FFF7ED] border-[#FED7AA] text-[#9A3412]',
      icon: CalendarClock,
      label: lang === 'hi' ? 'एक्सपायरी निगरानी' : 'Expiry Watch',
      msg: `${expiryItems.length} item${expiryItems.length === 1 ? '' : 's'} expiring within 90 days`,
    },
    {
      key: 'data',
      tone: 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1E40AF]',
      icon: Database,
      label: lang === 'hi' ? 'डेटा स्वास्थ्य' : 'Data Health',
      msg: skipped > 0 ? `${skipped} invalid row${skipped === 1 ? '' : 's'} skipped in last upload` : 'Last CSV upload: 0 errors',
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
      {alerts.map((a) => {
        const Icon = a.icon
        return (
          <button
            key={a.key}
            type="button"
            onClick={() => onFilterSelect?.(a.key)}
            className={`rounded-xl border px-3 py-2.5 flex items-start gap-2.5 text-left transition-transform hover:-translate-y-0.5 cursor-pointer ${a.tone}`}
          >
            <Icon className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="min-w-0 leading-snug">
              <div className="text-[10px] font-extrabold uppercase tracking-wider opacity-85">
                {a.label}
              </div>
              <div className="text-[11.5px] font-semibold leading-snug whitespace-normal break-words">{a.msg}</div>
            </div>
          </button>
        )
      })}
    </div>
  )
}
