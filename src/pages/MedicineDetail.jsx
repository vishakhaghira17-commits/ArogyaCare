import React from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Layers,
  ShieldAlert,
  Thermometer,
  Clock,
  CheckCircle2,
  MapPin,
  Ban,
  ArrowRight,
} from 'lucide-react'
import { STATUS_META, formatINR } from '../data/medicines'
import { MedicinePackSvg } from '../components/MedicinePackSvg'
import { LiquidHeartButton } from '../components/MotionPrimitives'

export function MedicineDetail({ medicines, mode, store, counterIds, onToggleSave }) {
  const { id } = useParams()
  const medicine = medicines.find((m) => m.id === id)

  if (!medicine) {
    return (
      <main className="max-w-[1000px] mx-auto px-4 sm:px-6 py-16 text-center space-y-3">
        <h1 className="font-display text-2xl font-extrabold text-ink-900">Medicine not found</h1>
        <p className="text-sm text-ink-500">
          The requested SKU <span className="font-mono">{id}</span> is not in this weekly stock list.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Catalog
        </Link>
      </main>
    )
  }

  const st = STATUS_META[medicine.status] || STATUS_META.in_stock
  const alternatives = medicines
    .filter((m) => m.id !== medicine.id && m.saltGroup === medicine.saltGroup)
    .sort((a, b) => {
      const rank = { in_stock: 0, low_stock: 1, out_of_stock: 2 }
      return (rank[a.status] ?? 3) - (rank[b.status] ?? 3)
    })

  return (
    <main className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-600 hover:text-brand-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Medicine Catalog
        </Link>
        <span className="font-mono text-[11px] text-ink-400">
          SKU {medicine.id} • HSN {medicine.hsn}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Visual Card */}
        <div className="lg:col-span-5 space-y-3">
          <div className="rounded-2xl bg-white border border-ink-200 shadow-card p-4">
            <MedicinePackSvg medicine={medicine} className="h-[260px] w-full border border-ink-100" />
            <div className="mt-3 flex items-center justify-between text-xs">
              <span className="font-semibold text-ink-700">{medicine.packSize}</span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${st.pill}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                {st.label} ({medicine.qty} units)
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-ink-900 text-ink-200 p-4 flex items-start gap-2.5 text-xs">
            <Ban className="w-4 h-4 text-brand-300 shrink-0 mt-0.5" />
            <div>
              <strong className="text-white">No Online Checkout / Rx Upload.</strong> This page is for informational stock &amp; salt transparency under UP FSDA Circular <span className="font-mono">{store.fsdaOrderRef}</span>.
            </div>
          </div>
        </div>

        {/* Right Details */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl bg-white border border-ink-200 shadow-card p-5 sm:p-6 space-y-5">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-brand-700">
                {medicine.manufacturer} • {medicine.category}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink-900 mt-1">
                {medicine.brand}
              </h1>
              <p className="text-sm text-ink-600 mt-2 leading-relaxed">{medicine.description}</p>
            </div>

            <div className="rounded-xl bg-brand-50/75 border border-brand-200/80 p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-brand-700">
                Generic Salt Composition
              </div>
              <div className="font-display text-base font-bold text-ink-900 mt-1">
                {medicine.genericSalt}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-ink-50 border border-ink-200/80 p-3.5 text-center">
                <div className="text-[10.5px] font-bold uppercase text-ink-400">
                  PTR (Retailer)
                </div>
                <div className="font-mono text-lg font-bold text-ink-900 mt-1 tnum">
                  {formatINR(medicine.ptr)}
                </div>
              </div>
              <div className="rounded-xl bg-brand-50 border border-brand-200 p-3.5 text-center">
                <div className="text-[10.5px] font-bold uppercase text-brand-700">
                  PTC (Consumer)
                </div>
                <div className="font-mono text-lg font-extrabold text-brand-900 mt-1 tnum">
                  {formatINR(medicine.ptc)}
                </div>
              </div>
              <div className="rounded-xl bg-ink-50 border border-ink-200/80 p-3.5 text-center">
                <div className="text-[10.5px] font-bold uppercase text-ink-400">MRP</div>
                <div className="font-mono text-lg font-bold text-ink-900 mt-1 tnum">
                  {formatINR(medicine.mrp)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl bg-ink-50 p-3 border border-ink-100">
                <div className="text-ink-400 font-semibold">Batch &amp; Expiry</div>
                <div className="font-mono font-bold text-ink-900 mt-1">{medicine.batchNo}</div>
                <div className="text-ink-500">Exp: {medicine.expiry}</div>
              </div>
              <div className="rounded-xl bg-ink-50 p-3 border border-ink-100">
                <div className="text-ink-400 font-semibold">Restock Status</div>
                <div className="font-semibold text-ink-900 mt-1 inline-flex items-center gap-1">
                  {medicine.restockEta ? (
                    <>
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      <span>{medicine.restockEta}</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Available now</span>
                    </>
                  )}
                </div>
              </div>
              <div className="rounded-xl bg-ink-50 p-3 border border-ink-100">
                <div className="text-ink-400 font-semibold">Storage</div>
                <div className="font-medium text-ink-800 mt-1 inline-flex items-start gap-1">
                  <Thermometer className="w-3.5 h-3.5 text-brand-600 shrink-0 mt-0.5" />
                  <span>{medicine.storage}</span>
                </div>
              </div>
            </div>

            {medicine.schedule !== 'OTC' && (
              <div className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800">
                <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>
                  <strong>{medicine.schedule} Prescription Medicine:</strong> Show a valid physical doctor prescription at our Hazratganj counter before dispensing.
                </span>
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <LiquidHeartButton
                saved={counterIds.has(medicine.id)}
                onClick={() => onToggleSave(medicine)}
                labelSave="Save to Counter List"
                labelSaved="Saved in Counter List"
                className="px-5 py-2.5 text-sm flex-1 sm:flex-none"
              />
              <Link
                to="/location"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold transition-colors"
              >
                <MapPin className="w-4 h-4" />
                <span>Check Store Directions</span>
              </Link>
            </div>
          </div>

          {/* Same-Salt Alternatives */}
          <div className="rounded-2xl bg-white border border-ink-200 shadow-card p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-brand-600" />
              <h2 className="font-display text-base font-bold text-ink-900">
                Same-Salt Alternatives ({alternatives.length})
              </h2>
            </div>
            {alternatives.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {alternatives.map((alt) => {
                  const ast = STATUS_META[alt.status]
                  return (
                    <Link
                      key={alt.id}
                      to={`/medicine/${alt.id}`}
                      className="rounded-xl border border-ink-200 hover:border-brand-400 p-3.5 flex items-center justify-between gap-3 transition-colors bg-ink-50/40"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-sm text-ink-900 truncate">
                            {alt.brand}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded-full text-[9.5px] font-bold border ${ast.pill}`}
                          >
                            {ast.short}
                          </span>
                        </div>
                        <div className="text-[11px] text-ink-500 mt-0.5">
                          {alt.manufacturer} • {alt.packSize}
                        </div>
                        <div className="text-xs font-mono font-bold text-brand-800 mt-1 tnum">
                          {mode === 'hospital'
                            ? `PTC ${formatINR(alt.ptc)} | PTR ${formatINR(alt.ptr)}`
                            : `MRP ${formatINR(alt.mrp)}`}
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-brand-600 shrink-0" />
                    </Link>
                  )
                })}
              </div>
            ) : (
              <p className="text-xs text-ink-500">
                No alternate brand for this exact salt is currently listed online. Visit our counter or speak with {store.pharmacist.name} ({store.pharmacist.uppcId}).
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
