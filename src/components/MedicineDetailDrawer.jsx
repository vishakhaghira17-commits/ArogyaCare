import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  Layers,
  ShieldAlert,
  Thermometer,
  Clock,
  ExternalLink,
  CheckCircle2,
  MapPin,
  ArrowRight,
  Ban,
  Bell,
} from 'lucide-react'
import { STATUS_META, formatINR } from '../data/medicines'
import { MedicinePackSvg } from './MedicinePackSvg'
import { LiquidHeartButton, VelocityDraggableTrack } from './MotionPrimitives'

export function MedicineDetailDrawer({
  medicine,
  allMedicines,
  mode,
  store,
  onClose,
  onSelectMedicine,
  isSaved,
  onToggleSave,
}) {
  const [notifyPhone, setNotifyPhone] = useState('')
  const [notifySavedId, setNotifySavedId] = useState(null)

  const alternatives = medicine
    ? allMedicines
        .filter((m) => m.id !== medicine.id && m.saltGroup === medicine.saltGroup)
        .sort((a, b) => {
          const order = { in_stock: 0, low_stock: 1, out_of_stock: 2 }
          return (order[a.status] ?? 3) - (order[b.status] ?? 3)
        })
    : []

  const st = medicine ? STATUS_META[medicine.status] || STATUS_META.in_stock : null

  return (
    <AnimatePresence>
      {medicine && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-stretch justify-end no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="med-drawer-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-ink-950/55 backdrop-blur-[2px]"
          />

          {/* Side Sheet on Desktop / Native Bottom Sheet on Mobile */}
          <motion.div
            initial={{ y: 48, opacity: 0.4, scale: 0.99 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 48, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="relative w-full sm:max-w-[490px] max-h-[90vh] sm:max-h-full sm:h-full rounded-t-3xl sm:rounded-none bg-white shadow-2xl flex flex-col overflow-hidden border-t sm:border-t-0 sm:border-l border-ink-200"
          >
            {/* Mobile drag handle */}
            <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0 bg-white">
              <div className="w-10 h-1 rounded-full bg-ink-300" />
            </div>

            {/* Header */}
            <div className="px-5 py-3.5 border-b border-ink-200 flex items-center justify-between gap-3 shrink-0 bg-white">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[10.5px] font-mono font-semibold text-ink-500">
                    {medicine.id}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${st.pill}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                    {st.label}
                  </span>
                </div>
                <h2
                  id="med-drawer-title"
                  className="font-display text-lg font-extrabold text-ink-900 truncate mt-0.5"
                >
                  {medicine.brand}
                </h2>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <Link
                  to={`/medicine/${medicine.id}`}
                  onClick={onClose}
                  title="Open full page view"
                  className="p-2 rounded-lg border border-ink-200 text-ink-600 hover:text-brand-700 hover:border-brand-300 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close detail drawer"
                  className="p-2 rounded-lg border border-ink-200 text-ink-600 hover:bg-ink-100 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Packaging Visual (Shared-Element Transition) */}
              <motion.div
                layoutId={`med-pack-${medicine.id}`}
                className="relative"
              >
                <MedicinePackSvg
                  medicine={medicine}
                  className="h-[168px] w-full border border-ink-200/80"
                />
                <span className="absolute bottom-3 left-3 z-20 px-2.5 py-1 rounded-lg bg-white/95 border border-ink-200 text-[11px] font-semibold text-ink-700 shadow-sm">
                  {medicine.packSize}
                </span>
              </motion.div>

              {/* Velocity Tilt Draggable Pack Preview ("faster drag, bigger swing") */}
              <VelocityDraggableTrack leftLabel="Shelf Stock" rightLabel="Counter Desk">
                <MedicinePackSvg medicine={medicine} className="h-20 w-24 rounded-xl border border-ink-200 shadow-sm" />
              </VelocityDraggableTrack>

              {/* Generic Salt Box */}
              <div className="rounded-xl bg-brand-50/75 border border-brand-200/80 p-3.5">
                <div className="text-[10.5px] font-bold uppercase tracking-wider text-brand-700 mb-1">
                  Active Generic Salt Composition
                </div>
                <div className="text-[13.5px] font-bold text-ink-900">
                  {medicine.genericSalt}
                </div>
                <div className="text-[11.5px] text-ink-600 mt-1">
                  Marketed by <span className="font-semibold text-ink-800">{medicine.manufacturer}</span> • Category: {medicine.category}
                </div>
              </div>

              {/* Pricing Breakdown Matrix */}
              <div className="rounded-xl border border-ink-200 overflow-hidden">
                <div className="px-3.5 py-2 bg-ink-50 border-b border-ink-200 flex items-center justify-between text-[11px]">
                  <span className="font-bold uppercase tracking-wider text-ink-600">
                    Price Transparency ({mode === 'hospital' ? 'Hospital Mode' : 'Retail Mode'})
                  </span>
                  <span className="text-ink-500 font-mono">HSN {medicine.hsn}</span>
                </div>
                <div className="grid grid-cols-3 divide-x divide-ink-100 p-3 text-center">
                  <div>
                    <div className="text-[9.5px] font-semibold uppercase text-ink-400">
                      Wholesale Purchase (PTR)
                    </div>
                    <div className="font-mono text-sm font-bold text-ink-800 mt-0.5 tnum">
                      {formatINR(medicine.ptr)}
                    </div>
                  </div>
                  <div className="bg-[#EFF6FF]/70">
                    <div className="text-[9.5px] font-bold uppercase text-[#2563EB]">
                      Consumer / IP (PTC)
                    </div>
                    <div className="font-mono text-sm font-extrabold text-[#1E40AF] mt-0.5 tnum">
                      {formatINR(medicine.ptc)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[9.5px] font-semibold uppercase text-ink-400">MRP</div>
                    <div className="font-mono text-sm font-bold text-ink-900 mt-0.5 tnum">
                      {formatINR(medicine.mrp)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Availability & Restock */}
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-ink-50 border border-ink-200/70 p-3">
                  <div className="text-ink-500 text-[10.5px] font-semibold">Counter Stock</div>
                  <div className="font-display font-bold text-ink-900 text-sm mt-0.5 tnum">
                    {medicine.qty > 0 ? `${medicine.qty} packs ready` : 'Currently 0 packs'}
                  </div>
                  <div className="text-[10.5px] text-ink-500 mt-0.5 inline-flex items-center gap-1">
                    {medicine.restockEta ? (
                      <>
                        <Clock className="w-3 h-3 text-amber-600" />
                        <span>{medicine.restockEta}</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>Desk 1 &amp; 2 verified</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="rounded-xl bg-ink-50 border border-ink-200/70 p-3">
                  <div className="text-ink-500 text-[10.5px] font-semibold">Batch &amp; Expiry</div>
                  <div className="font-mono font-bold text-ink-900 text-sm mt-0.5">
                    {medicine.batchNo}
                  </div>
                  <div className="text-[10.5px] text-ink-500 mt-0.5">
                    Expiry: <span className="font-semibold text-ink-800">{medicine.expiry}</span>
                  </div>
                </div>
              </div>

              {/* Optional Informational Restock Callback Note (for Low / Out of Stock) */}
              {medicine.status !== 'in_stock' && (
                <div className="rounded-xl bg-[#FEF3C7]/70 border border-[#FCD34D] p-3.5 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#92400E]">
                    <Bell className="w-3.5 h-3.5" />
                    <span>Optional Restock Alert Note (Informational)</span>
                  </div>
                  <p className="text-[11px] text-[#92400E]/90 leading-snug">
                    {medicine.restockEta || 'Next distributor delivery scheduled shortly.'} Leave a number to request a stock-arrival SMS from our desk (no online order or payment).
                  </p>
                  {notifySavedId === medicine.id ? (
                    <div className="text-[11.5px] font-semibold text-[#15803D] bg-[#DCFCE7] border border-[#86EFAC] rounded-lg px-3 py-1.5 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Demo restock reminder noted for counter desk.
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="tel"
                        maxLength={10}
                        value={notifyPhone}
                        onChange={(e) => setNotifyPhone(e.target.value.replace(/\D/g, ''))}
                        placeholder="10-digit mobile (optional)"
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-[#FCD34D] bg-white text-xs font-mono focus:outline-none focus:border-[#0B6E69]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setNotifySavedId(medicine.id)
                          setNotifyPhone('')
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#0B6E69] hover:bg-[#074F4B] text-white text-xs font-semibold shrink-0"
                      >
                        Notify Me
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Description & Storage */}
              <div className="space-y-2 text-[12.5px] text-ink-600 leading-relaxed">
                <p>{medicine.description}</p>
                <div className="flex items-center gap-2 text-[11.5px] text-ink-700 bg-ink-50 rounded-lg px-3 py-2 border border-ink-100">
                  <Thermometer className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                  <span>
                    <strong>Storage:</strong> {medicine.storage}
                  </span>
                </div>
                {medicine.schedule !== 'OTC' && (
                  <div className="flex items-start gap-2 text-[11.5px] text-rose-800 bg-rose-50 rounded-lg px-3 py-2 border border-rose-200/80">
                    <ShieldAlert className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>{medicine.schedule} Medicine:</strong> Dispensed strictly at our counter upon presenting a valid physical doctor prescription.
                    </span>
                  </div>
                )}
              </div>

              {/* Same-Salt Alternatives */}
              <div className="pt-2 border-t border-ink-200">
                <div className="flex items-center justify-between mb-2.5">
                  <div className="flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-brand-600" />
                    <h3 className="font-display text-sm font-bold text-ink-900">
                      Same-Salt Alternatives ({alternatives.length})
                    </h3>
                  </div>
                  <span className="text-[10.5px] text-ink-500">Consult pharmacist</span>
                </div>

                {alternatives.length > 0 ? (
                  <div className="space-y-2">
                    {alternatives.map((alt) => {
                      const ast = STATUS_META[alt.status]
                      const diff = medicine.ptc - alt.ptc
                      return (
                        <div
                          key={alt.id}
                          className="rounded-xl border border-ink-200 hover:border-brand-300 bg-white p-3 flex items-center justify-between gap-3 transition-colors"
                        >
                          <button
                            type="button"
                            onClick={() => onSelectMedicine(alt)}
                            className="text-left min-w-0 flex-1"
                          >
                            <div className="flex items-center gap-1.5">
                              <span className="text-[13px] font-bold text-ink-900 truncate">
                                {alt.brand}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9.5px] font-bold border ${ast.pill}`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${ast.dot}`} />
                                {ast.short}
                              </span>
                            </div>
                            <div className="text-[11px] text-ink-500 mt-0.5 truncate">
                              {alt.manufacturer} • {alt.packSize}
                            </div>
                            <div className="text-[11px] font-mono text-ink-700 mt-1 tnum">
                              PTC {formatINR(alt.ptc)} • MRP {formatINR(alt.mrp)}
                              {diff > 0 && (
                                <span className="ml-1.5 text-emerald-700 font-semibold">
                                  ({formatINR(diff)} lower PTC)
                                </span>
                              )}
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => onSelectMedicine(alt)}
                            className="p-2 rounded-lg bg-brand-50 text-brand-700 hover:bg-brand-100 shrink-0"
                            aria-label={`View ${alt.brand}`}
                          >
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="rounded-xl bg-ink-50 border border-dashed border-ink-200 p-3.5 text-xs text-ink-500">
                    No other listed brand shares this exact salt formulation in the current weekly catalog. Ask our duty pharmacist ({store.pharmacist.name}) at the desk for generic substitutes.
                  </div>
                )}
              </div>

              {/* Compliance Note */}
              <div className="rounded-xl bg-ink-900 text-ink-200 p-3 text-[11px] flex items-start gap-2.5">
                <Ban className="w-4 h-4 text-brand-300 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-white">Walk-In Counter Only.</span> Online ordering, checkout, and prescription uploads are disabled under UP FSDA Circular <span className="font-mono">{store.fsdaOrderRef}</span>.
                </div>
              </div>
            </div>

            {/* Sticky Bottom Bar */}
            <div className="px-5 py-3.5 border-t border-ink-200 bg-white flex items-center gap-2.5 shrink-0">
              <LiquidHeartButton
                saved={isSaved(medicine.id)}
                onClick={() => onToggleSave(medicine)}
                labelSave="Save to Counter List"
                labelSaved="Saved in Counter List"
                className="flex-1 py-2.5 text-[13px]"
              />
              <Link
                to="/location"
                onClick={onClose}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-[13px] font-semibold transition-colors shrink-0"
              >
                <MapPin className="w-4 h-4" />
                <span>Store Map</span>
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
