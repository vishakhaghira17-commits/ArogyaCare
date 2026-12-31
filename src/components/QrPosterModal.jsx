import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import { X, Printer, ShieldCheck, Phone, MapPin, Award } from 'lucide-react'
import { formatDisplayDate } from '../data/medicines'

/**
 * Printable A4/A5 Counter Compliance QR Standee.
 * Rendered inside <QrPrintPortal /> for clean, isolated 1-page A4 print output.
 */
export function QrStandeeCard({ store, size = 'A4', posterLang = 'both' }) {
  const isA5 = size === 'A5'
  const scanText =
    posterLang === 'hi'
      ? 'लाइसेंस व साप्ताहिक स्टॉक सत्यापन हेतु स्कैन करें'
      : posterLang === 'en'
        ? 'Scan to check live counter stock (No online sales)'
        : 'Scan to check live counter stock • लाइसेंस व स्टॉक हेतु स्कैन करें'

  return (
    <div
      className={`print-only-poster mx-auto bg-white border-2 border-[#0B6E69] rounded-2xl shadow-card overflow-hidden ${
        isA5 ? 'print-poster-a5 max-w-[360px]' : 'max-w-[490px]'
      }`}
    >
      {/* Top Band */}
      <div className={`bg-[#074F4B] text-white text-center ${isA5 ? 'p-4' : 'p-6'}`}>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/25 text-[10px] font-bold uppercase tracking-wider mb-2">
          <ShieldCheck className="w-3 h-3 text-[#86EFAC]" />
          <span>UP FSDA Order {store.fsdaOrderRef}</span>
        </div>
        <h3 className={`font-display font-extrabold tracking-tight ${isA5 ? 'text-xl' : 'text-2xl'}`}>
          {store.name}
        </h3>
        <p className="text-[11.5px] text-teal-100 mt-0.5">
          {store.addressLine1}, {store.addressLine2}, {store.city}&nbsp;–&nbsp;{store.pincode}
        </p>
      </div>

      {/* Main QR Section */}
      <div className={`flex flex-col items-center text-center ${isA5 ? 'p-4 gap-3' : 'p-6 gap-4'}`}>
        <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#074F4B]">
          {scanText}
        </div>

        <div className="qr-print-frame w-[220px] h-[220px] p-2.5 rounded-2xl bg-white border-2 border-[#0F172A] flex items-center justify-center">
          <QRCodeSVG
            value={store.portalUrl}
            size={220}
            level="H"
            fgColor="#000000"
            bgColor="#ffffff"
            includeMargin={false}
            className="w-full h-full max-w-full max-h-full"
          />
        </div>

        <div className="font-mono text-[11px] text-[#0F172A] bg-slate-50 border border-slate-200 px-3 py-1 rounded-lg">
          {store.portalUrl}
        </div>

        {/* Licence Details Grid */}
        <div className="w-full grid grid-cols-2 gap-2.5 text-left text-[11px] pt-1">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
            <div className="text-[9.5px] font-bold uppercase text-slate-500">Form 20 Licence</div>
            <div className="font-mono font-bold text-[#0F172A] mt-0.5 break-all">
              {store.form20Number}
            </div>
            <div className="text-[9.5px] text-slate-500">Valid: {store.form20ValidUpto}</div>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
            <div className="text-[9.5px] font-bold uppercase text-slate-500">Form 21 Licence</div>
            <div className="font-mono font-bold text-[#0F172A] mt-0.5 break-all">
              {store.form21Number}
            </div>
            <div className="text-[9.5px] text-slate-500">Valid: {store.form21ValidUpto}</div>
          </div>
        </div>

        {/* Pharmacist Bar */}
        <div className="w-full rounded-xl bg-[#F0FDFA] border border-[#99F6E4] px-3 py-2 flex items-center justify-between gap-2 text-left text-[11px]">
          <div className="flex items-center gap-2 min-w-0">
            <Award className="w-4 h-4 text-[#0B6E69] shrink-0" />
            <div className="min-w-0">
              <div className="font-bold text-[#0F172A] truncate">
                {store.pharmacist.name} ({store.pharmacist.qualification.split(',')[0]})
              </div>
              <div className="font-mono text-[10px] text-[#074F4B]">{store.pharmacist.uppcId}</div>
            </div>
          </div>
          <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-[#DCFCE7] border border-[#86EFAC] text-[#15803D] shrink-0">
            Registered
          </span>
        </div>

        {/* Footer Info */}
        <div className="w-full pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-slate-600">
          <span className="inline-flex items-center gap-1">
            <Phone className="w-3 h-3 text-[#0B6E69]" />
            <span className="font-semibold text-[#0F172A]">{store.phone}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3 h-3 text-[#0B6E69]" />
            <span>Hazratganj, Lucknow</span>
          </span>
        </div>
        <div className="text-[10px] text-slate-500 leading-snug">
          Updated: {formatDisplayDate(store.lastUpdatedAt)} • Walk-in billing desk only. Strictly no online sales, checkout, or Rx upload.
        </div>
      </div>
    </div>
  )
}

/**
 * Isolated body-level portal used exclusively by @media print.
 * When active, adds `printing-qr-poster` to <body> so #root collapses cleanly
 * and ONLY 1 crisp A4 poster page renders in Print Preview / PDF export.
 */
export function QrPrintPortal({ store, size = 'A4', posterLang = 'both' }) {
  useEffect(() => {
    document.body.classList.add('printing-qr-poster')
    return () => {
      document.body.classList.remove('printing-qr-poster')
    }
  }, [])

  return createPortal(
    <div className="qr-print-portal">
      <QrStandeeCard store={store} size={size} posterLang={posterLang} />
    </div>,
    document.body
  )
}

export function QrPosterModal({ isOpen, onClose, store }) {
  const [size, setSize] = useState('A4')
  const [posterLang, setPosterLang] = useState('both')

  const caption =
    posterLang === 'hi'
      ? 'लाइव काउंटर स्टॉक जांचने के लिए स्कैन करें (कोई ऑनलाइन बिक्री नहीं)'
      : 'Scan to check live counter stock (No online sales)'

  return (
    <>
      {isOpen && <QrPrintPortal store={store} size={size} posterLang={posterLang} />}
      <AnimatePresence>
        {isOpen && (
          <div
            className="no-print fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="qr-modal-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              className="absolute inset-0 bg-ink-950/60 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.18 }}
              className="relative w-full max-w-sm max-h-[90dvh] flex flex-col overflow-hidden rounded-2xl bg-white shadow-xl border border-slate-200"
            >
              {/* Compact Sticky Header */}
              <div className="px-4 py-2.5 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0 bg-white">
                <div className="min-w-0">
                  <h2 id="qr-modal-title" className="font-display text-sm font-extrabold text-[#0F172A] truncate">
                    {store.name} — Counter QR
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close QR poster preview"
                  className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Compact Scroll-Safe Body */}
              <div className="p-3 sm:p-4 overflow-y-auto flex flex-col items-center text-center gap-2">
                {/* Tiny Language & Poster Size Controls */}
                <div className="w-full flex items-center justify-between gap-2">
                  <div className="inline-flex p-0.5 rounded-lg bg-slate-100 border border-slate-200 text-[10px] font-bold">
                    {[
                      { id: 'en', label: 'EN' },
                      { id: 'hi', label: 'हिं' },
                      { id: 'both', label: 'EN+हिं' },
                    ].map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => setPosterLang(l.id)}
                        className={`px-2 py-0.5 rounded-md transition-colors cursor-pointer ${
                          posterLang === l.id ? 'bg-[#0D9488] text-white' : 'text-slate-600'
                        }`}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                  <div className="inline-flex p-0.5 rounded-lg bg-slate-100 border border-slate-200 text-[10px] font-bold">
                    {['A4', 'A5'].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSize(s)}
                        className={`px-2 py-0.5 rounded-md transition-colors cursor-pointer ${
                          size === s ? 'bg-[#0F172A] text-white' : 'text-slate-600'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Constrained QR Box with clean quiet-zone border */}
                <div className="w-[156px] h-[156px] sm:w-[176px] sm:h-[176px] shrink-0 p-2 bg-white border border-slate-200 rounded-xl flex items-center justify-center shadow-sm">
                  <QRCodeSVG
                    value={store.portalUrl}
                    size={176}
                    level="H"
                    fgColor="#000000"
                    bgColor="#ffffff"
                    includeMargin={false}
                    className="w-full h-full max-w-full max-h-full"
                  />
                </div>

                <div className="space-y-1 w-full">
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#DCFCE7] border border-[#86EFAC] text-[#15803D] text-[10px] font-bold">
                    <ShieldCheck className="w-3 h-3" />
                    <span>UP FSDA • {store.fsdaOrderRef}</span>
                  </div>
                  <div className="font-display text-sm font-extrabold text-[#0F172A] leading-tight">
                    {store.name}
                  </div>
                  <div className="font-mono text-[10px] text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 leading-snug">
                    <div>F-20: <strong className="text-[#0F172A]">{store.form20Number}</strong></div>
                    <div>F-21: <strong className="text-[#0F172A]">{store.form21Number}</strong></div>
                  </div>
                  <p className="text-xs leading-snug text-slate-600 pt-0.5">
                    {caption}
                  </p>
                  <div className="font-mono text-[10px] text-[#0B6E69] truncate">
                    {store.portalUrl}
                  </div>
                </div>
              </div>

              {/* Compact Sticky Action Bar */}
              <div className="px-4 py-2.5 border-t border-slate-200 flex items-center gap-2 shrink-0 bg-slate-50">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 py-2 px-3 rounded-xl bg-[#0B6E69] hover:bg-[#074F4B] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Poster</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-bold inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
