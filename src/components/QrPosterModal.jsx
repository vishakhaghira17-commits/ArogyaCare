import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import { X, Printer, ShieldCheck, Phone, MapPin, Award } from 'lucide-react'
import { formatDisplayDate } from '../data/medicines'

export function QrStandeeCard({ store, size = 'A4', posterLang = 'both' }) {
  const isA5 = size === 'A5'
  const scanText =
    posterLang === 'hi'
      ? 'लाइसेंस व साप्ताहिक स्टॉक सत्यापन हेतु स्कैन करें'
      : posterLang === 'en'
        ? 'Scan to Verify Licences & Weekly Live Stock'
        : 'Scan to Verify Licences & Weekly Stock / लाइसेंस व स्टॉक हेतु स्कैन करें'
  return (
    <div
      className={`print-only-poster mx-auto bg-white border-2 border-brand-600 rounded-2xl shadow-card overflow-hidden ${
        isA5 ? 'print-poster-a5 max-w-[360px]' : 'max-w-[490px]'
      }`}
    >
      {/* Top Band */}
      <div className={`bg-gradient-to-r from-brand-700 to-ink-900 text-white text-center ${isA5 ? 'p-4' : 'p-6'}`}>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-[10px] font-bold uppercase tracking-wider mb-2">
          <ShieldCheck className="w-3 h-3 text-emerald-300" />
          <span>UP FSDA Order {store.fsdaOrderRef}</span>
        </div>
        <h3 className={`font-display font-extrabold tracking-tight ${isA5 ? 'text-xl' : 'text-2xl'}`}>
          {store.name}
        </h3>
        <p className="text-[11.5px] text-brand-100 mt-0.5">
          {store.addressLine1}, {store.addressLine2}, {store.city} – {store.pincode}
        </p>
      </div>

      {/* Main QR Section */}
      <div className={`flex flex-col items-center text-center ${isA5 ? 'p-4 gap-3' : 'p-6 gap-4'}`}>
        <div className="text-[11px] font-bold uppercase tracking-[0.10em] text-brand-700">
          {scanText}
        </div>

        <div className="p-3.5 rounded-2xl bg-white border-2 border-ink-200 shadow-sm">
          <QRCodeSVG
            value={store.portalUrl}
            size={isA5 ? 160 : 204}
            level="H"
            fgColor="#0f1e2e"
            bgColor="#ffffff"
          />
        </div>

        <div className="font-mono text-[11px] text-ink-600 bg-ink-50 border border-ink-200 px-3 py-1 rounded-lg">
          {store.portalUrl}
        </div>

        {/* Licence Details Grid */}
        <div className="w-full grid grid-cols-2 gap-2 text-left text-[11px] pt-1">
          <div className="rounded-xl bg-ink-50 border border-ink-200/80 p-2.5">
            <div className="text-[9.5px] font-bold uppercase text-ink-400">Form 20 Licence</div>
            <div className="font-mono font-bold text-ink-900 mt-0.5 break-all">
              {store.form20Number}
            </div>
            <div className="text-[9.5px] text-ink-500">Valid: {store.form20ValidUpto}</div>
          </div>
          <div className="rounded-xl bg-ink-50 border border-ink-200/80 p-2.5">
            <div className="text-[9.5px] font-bold uppercase text-ink-400">Form 21 Licence</div>
            <div className="font-mono font-bold text-ink-900 mt-0.5 break-all">
              {store.form21Number}
            </div>
            <div className="text-[9.5px] text-ink-500">Valid: {store.form21ValidUpto}</div>
          </div>
        </div>

        {/* Pharmacist Bar */}
        <div className="w-full rounded-xl bg-brand-50/75 border border-brand-200/80 px-3 py-2 flex items-center justify-between gap-2 text-left text-[11px]">
          <div className="flex items-center gap-2 min-w-0">
            <Award className="w-4 h-4 text-brand-700 shrink-0" />
            <div className="min-w-0">
              <div className="font-bold text-ink-900 truncate">
                {store.pharmacist.name} ({store.pharmacist.qualification.split(',')[0]})
              </div>
              <div className="font-mono text-[10px] text-brand-800">{store.pharmacist.uppcId}</div>
            </div>
          </div>
          <span className="text-[9.5px] font-semibold px-2 py-0.5 rounded bg-white border border-brand-200 text-brand-800 shrink-0">
            Registered
          </span>
        </div>

        {/* Footer Info */}
        <div className="w-full pt-2 border-t border-ink-100 flex flex-wrap items-center justify-between gap-2 text-[10px] text-ink-500">
          <span className="inline-flex items-center gap-1">
            <Phone className="w-3 h-3 text-brand-600" />
            <span className="font-semibold text-ink-700">{store.phone}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3 h-3 text-brand-600" />
            <span>Hazratganj, Lucknow</span>
          </span>
        </div>
        <div className="text-[9.5px] text-ink-400 leading-snug">
          Updated: {formatDisplayDate(store.lastUpdatedAt)} • Walk-in billing desk only. Strictly no online sales, checkout, or Rx upload.
        </div>
      </div>
    </div>
  )
}

export function QrPosterModal({ isOpen, onClose, store }) {
  const [size, setSize] = useState('A4')
  const [posterLang, setPosterLang] = useState('both')

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="qr-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-ink-950/65 backdrop-blur-sm no-print"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-[600px] max-h-[92vh] overflow-y-auto rounded-2xl bg-ink-50 shadow-popover border border-ink-200 p-4 sm:p-6"
          >
            <div className="no-print flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 id="qr-modal-title" className="font-display text-base font-extrabold text-ink-900">
                  Counter Compliance QR Standee
                </h2>
                <p className="text-xs text-ink-500">
                  Ready to print for billing counter display
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div className="inline-flex p-0.5 rounded-lg bg-white border border-ink-200 text-[10.5px] font-semibold">
                  {[
                    { id: 'en', label: 'EN' },
                    { id: 'hi', label: 'हिं' },
                    { id: 'both', label: 'EN+हिं' },
                  ].map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setPosterLang(l.id)}
                      className={`px-2 py-1 rounded-md transition-colors ${
                        posterLang === l.id ? 'bg-[#0D9488] text-white' : 'text-ink-600'
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
                <div className="inline-flex p-0.5 rounded-lg bg-white border border-ink-200 text-[11px] font-semibold">
                  {['A4', 'A5'].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      className={`px-2.5 py-1 rounded-md transition-colors ${
                        size === s ? 'bg-ink-900 text-white' : 'text-ink-600'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close QR poster preview"
                  className="p-1.5 rounded-lg bg-white border border-ink-200 text-ink-600 hover:bg-ink-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <QrStandeeCard store={store} size={size} posterLang={posterLang} />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
