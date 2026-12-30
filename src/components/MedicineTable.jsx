import React from 'react'
import { Layers, Eye } from 'lucide-react'
import { STATUS_META, formatINR } from '../data/medicines'
import { LiquidHeartButton } from './MotionPrimitives'

export function MedicineTable({
  medicines,
  mode,
  counterIds,
  onToggleSave,
  onCheckAvailability,
  altCountMap,
}) {
  return (
    <div className="rounded-2xl bg-white border border-ink-200/90 shadow-card overflow-hidden">
      <div className="px-4 py-2.5 bg-ink-50/90 border-b border-ink-200 flex items-center justify-between text-[11px] text-ink-500">
        <span className="font-semibold uppercase tracking-wider text-ink-600">
          Drug Inspector Audit Table View
        </span>
        <span className="hidden sm:inline">
          Showing {mode === 'hospital' ? 'PTR, PTC, MRP & Generic Salt' : 'Brand, Batch, Expiry & MRP'} • Scroll horizontally on mobile
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[780px]">
          <thead>
            <tr className="border-b border-ink-200 bg-white text-[11px] font-bold uppercase tracking-wider text-ink-500">
              <th className="py-3 pl-4 pr-3">SKU / Brand</th>
              <th className="py-3 px-3">Generic Salt Composition</th>
              <th className="py-3 px-3">Manufacturer &amp; Pack</th>
              <th className="py-3 px-3">Batch / Exp</th>
              <th className="py-3 px-3 text-center">Status</th>
              {mode === 'hospital' ? (
                <>
                  <th className="py-3 px-2.5 text-right" title="Wholesale Purchase Price (PTR)">PTR (Whl)</th>
                  <th className="py-3 px-2.5 text-right text-[#2563EB]" title="Consumer/In-Patient Price (PTC)">PTC (Cons)</th>
                </>
              ) : null}
              <th className="py-3 px-3 text-right">MRP</th>
              <th className="py-3 pl-3 pr-4 text-right">Counter Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100 text-[12.5px]">
            {medicines.map((med) => {
              const st = STATUS_META[med.status] || STATUS_META.in_stock
              const saved = counterIds.has(med.id)
              const alts = altCountMap[med.id] || 0

              return (
                <tr
                  key={med.id}
                  onClick={() => onCheckAvailability(med)}
                  className="hover:bg-brand-50/35 transition-colors cursor-pointer"
                >
                  <td className="py-3 pl-4 pr-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[9.5px] font-mono font-bold px-1.5 py-0.5 rounded border shrink-0 ${
                          med.schedule === 'OTC'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}
                      >
                        {med.schedule}
                      </span>
                      <div>
                        <div className="font-semibold text-ink-900 leading-tight">{med.brand}</div>
                        <div className="text-[10.5px] font-mono text-ink-400">{med.id}</div>
                      </div>
                    </div>
                  </td>

                  <td className="py-3 px-3 max-w-[230px]">
                    <div className="text-[12px] text-ink-700 leading-snug line-clamp-2">
                      {med.genericSalt}
                    </div>
                    {alts > 0 && (
                      <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-brand-700">
                        <Layers className="w-2.5 h-2.5" />
                        {alts} same-salt alt
                      </span>
                    )}
                  </td>

                  <td className="py-3 px-3">
                    <div className="font-medium text-ink-800">{med.manufacturer}</div>
                    <div className="text-[11px] text-ink-500">{med.packSize}</div>
                  </td>

                  <td className="py-3 px-3 font-mono text-[11px] text-ink-600 tnum">
                    <div>{med.batchNo}</div>
                    <div className="text-ink-400">Exp {med.expiry}</div>
                  </td>

                  <td className="py-3 px-3 text-center">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold border whitespace-nowrap ${st.pill}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                      {st.short}
                    </span>
                    <div className="text-[10px] text-ink-400 font-mono mt-0.5 tnum">
                      {med.qty} units
                    </div>
                  </td>

                  {mode === 'hospital' && (
                    <>
                      <td className="py-3 px-2.5 text-right font-mono font-semibold text-ink-700 tnum">
                        {formatINR(med.ptr)}
                      </td>
                      <td className="py-3 px-2.5 text-right font-mono font-bold text-brand-800 tnum">
                        {formatINR(med.ptc)}
                      </td>
                    </>
                  )}

                  <td className="py-3 px-3 text-right font-mono font-bold text-ink-900 tnum">
                    {formatINR(med.mrp)}
                  </td>

                  <td
                    className="py-3 pl-3 pr-4 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-1.5">
                      <LiquidHeartButton
                        saved={saved}
                        onClick={() => onToggleSave(med)}
                        compact
                        labelSave="Save"
                        labelSaved="Saved"
                      />
                      <button
                        type="button"
                        onClick={() => onCheckAvailability(med)}
                        className="p-1.5 rounded-lg border border-ink-200 hover:border-brand-300 hover:bg-brand-50 text-ink-600 hover:text-brand-700 transition-colors"
                        title="Check availability & alternatives"
                        aria-label={`Inspect ${med.brand}`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
