import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  ClipboardList,
  Trash2,
  Plus,
  Minus,
  Copy,
  Printer,
  Ban,
  Share2,
} from 'lucide-react'
import { STATUS_META, formatINR } from '../data/medicines'
import { HoldToConfirmButton, ProgressButton } from './MotionPrimitives'
import { useLanguage } from '../context/LanguageContext'

export function CounterListDrawer({
  isOpen,
  onClose,
  items, // [{ medicine, qty }]
  mode,
  store,
  onUpdateQty,
  onRemove,
  onClear,
}) {
  const { t, lang } = useLanguage()
  const [copyState, setCopyState] = useState('idle') // 'idle' | 'loading' | 'success'
  const [copyProgress, setCopyProgress] = useState(0)

  const totalMrp = items.reduce((sum, item) => sum + item.medicine.mrp * item.qty, 0)
  const totalPtc = items.reduce((sum, item) => sum + item.medicine.ptc * item.qty, 0)

  const buildShareText = () => {
    const header =
      lang === 'hi'
        ? [
            `नमस्ते ${store.name},`,
            `मैंने आपकी वेबसाइट पर दवा उपलब्धता देखी है और काउंटर पर (शेड्यूल H/H1 के लिए वैध प्रिस्क्रिप्शन के साथ) पूछताछ हेतु आना चाहता/चाहती हूँ:`,
          ]
        : [
            `Hello ${store.name},`,
            `I checked your website for availability and plan to visit the counter (with a valid prescription for Schedule H/H1 items) regarding:`,
          ]
    const footer =
      lang === 'hi'
        ? `केवल सूचनात्मक विज़िट चेकलिस्ट — यह कोई ऑर्डर, बुकिंग या बिल नहीं है।`
        : `Informational Visit Checklist only — not an order, reservation, or bill.`
    return [
      ...header,
      '──────────────────',
      ...items.map(
        (i, idx) =>
          `${idx + 1}. ${i.medicine.brand} (${i.medicine.packSize}) × ${i.qty} — ${
            STATUS_META[i.medicine.status].short
          } [${i.medicine.schedule}]`
      ),
      '──────────────────',
      footer,
    ].join('\n')
  }

  const handleCopy = () => {
    setCopyState('loading')
    setCopyProgress(30)
    setTimeout(() => setCopyProgress(75), 180)
    setTimeout(async () => {
      try {
        await navigator.clipboard.writeText(buildShareText())
      } catch { /* ignore */ }
      setCopyProgress(100)
      setCopyState('success')
      setTimeout(() => {
        setCopyState('idle')
        setCopyProgress(0)
      }, 2000)
    }, 420)
  }

  const handleWhatsAppShare = () => {
    const url = `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(buildShareText())}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-stretch justify-end no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="counter-list-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-ink-950/55 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ y: 48, opacity: 0.4, scale: 0.99 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 48, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="relative w-full sm:max-w-[440px] max-h-[88vh] sm:max-h-full sm:h-full rounded-t-3xl sm:rounded-none bg-white shadow-2xl flex flex-col overflow-hidden border-t sm:border-t-0 sm:border-l border-ink-200"
          >
            {/* Mobile handle */}
            <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
              <div className="w-10 h-1 rounded-full bg-ink-300" />
            </div>

            {/* Header */}
            <div className="px-5 py-4 border-b border-ink-200 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-brand-50 border border-brand-200 text-brand-700 flex items-center justify-center">
                  <ClipboardList className="w-4 h-4" />
                </span>
                <div>
                  <h2 id="counter-list-title" className="font-display text-base font-extrabold text-ink-900">
                    {t('visitListTitle')}
                  </h2>
                  <p className="text-[11px] text-ink-500">
                    {t('visitListDisclaimer')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Counter List"
                className="p-2 rounded-lg border border-ink-200 text-ink-600 hover:bg-ink-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Compliance Banner */}
            <div className="px-5 py-2.5 bg-amber-50 border-b border-amber-200/80 flex items-start gap-2 text-[11px] text-amber-900 shrink-0">
              <Ban className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
              <span>
                <strong>Not an online cart.</strong> Strictly for physical counter inquiry &amp; pharmacist review. Bring valid prescription for Schedule H/H1 items.
              </span>
            </div>

            {/* List Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              {items.length === 0 ? (
                <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center px-6">
                  <div className="w-12 h-12 rounded-2xl bg-ink-100 text-ink-400 flex items-center justify-center mb-3">
                    <ClipboardList className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-sm font-bold text-ink-900">
                    Your Counter List is empty
                  </h3>
                  <p className="text-xs text-ink-500 mt-1 max-w-[260px]">
                    Tap the heart button <strong>“Save to List”</strong> on any medicine to prepare a handy slip for the pharmacy counter.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[11px] text-ink-500 pb-1">
                    <span className="font-semibold uppercase tracking-wider">
                      {items.length} Saved Item{items.length === 1 ? '' : 's'}
                    </span>
                    <HoldToConfirmButton
                      label="Hold to clear"
                      holdingLabel="Clearing…"
                      confirmedLabel="Cleared"
                      icon={Trash2}
                      variant="danger"
                      durationMs={850}
                      onConfirm={onClear}
                      className="px-2.5 py-1 text-[10.5px]"
                    />
                  </div>

                  {items.map(({ medicine, qty }) => {
                    const st = STATUS_META[medicine.status]
                    return (
                      <div
                        key={medicine.id}
                        className="rounded-xl border border-ink-200 bg-white p-3 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[13px] font-bold text-ink-900">
                                {medicine.brand}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9.5px] font-bold border ${st.pill}`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                                {st.short}
                              </span>
                            </div>
                            <div className="text-[11px] text-ink-500 truncate mt-0.5">
                              {mode === 'hospital' ? medicine.genericSalt : `${medicine.manufacturer} • ${medicine.packSize}`}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemove(medicine.id)}
                            aria-label={`Remove ${medicine.brand}`}
                            className="p-1.5 rounded-lg text-ink-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center justify-between pt-1.5 border-t border-ink-100">
                          <div className="inline-flex items-center rounded-lg border border-ink-200 bg-ink-50">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(medicine.id, qty - 1)}
                              className="p-1.5 text-ink-600 hover:text-ink-900"
                              aria-label="Decrease count"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-7 text-center text-xs font-mono font-bold text-ink-900 tnum">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(medicine.id, qty + 1)}
                              className="p-1.5 text-ink-600 hover:text-ink-900"
                              aria-label="Increase count"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="text-right font-mono tnum">
                            <div className="text-xs font-bold text-ink-900">
                              {formatINR((mode === 'hospital' ? medicine.ptc : medicine.mrp) * qty)}
                            </div>
                            <div className="text-[10px] text-ink-400">
                              {mode === 'hospital'
                                ? `Est. PTC • MRP ${formatINR(medicine.mrp * qty)}`
                                : 'Est. MRP'}
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Footer totals & desk actions */}
            {items.length > 0 && (
              <div className="px-5 py-4 border-t border-ink-200 bg-ink-50/70 space-y-3 shrink-0">
                <div className="space-y-1 text-xs">
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-[#0A5C61]">
                    {t('indicativeRefOnly')}
                  </div>
                  <div className="flex items-center justify-between text-ink-600">
                    <span>Reference MRP</span>
                    <span className="font-mono font-semibold text-ink-900 tnum">
                      {formatINR(totalMrp)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#1D4ED8] font-semibold">
                    <span>Reference PTC</span>
                    <span className="font-mono font-bold tnum">
                      {formatINR(totalPtc)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <ProgressButton
                    state={copyState}
                    progress={copyProgress}
                    idleLabel="Copy Slip"
                    loadingLabel="Formatting…"
                    successLabel="Copied!"
                    icon={Copy}
                    onClick={handleCopy}
                    className="py-2.5 px-3 text-xs rounded-xl"
                  />
                  <button
                    type="button"
                    onClick={handleWhatsAppShare}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold transition-colors"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>{t('whatsappInquiry')}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-ink-900 hover:bg-ink-800 text-white text-xs font-semibold transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Counter Reference Slip</span>
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
