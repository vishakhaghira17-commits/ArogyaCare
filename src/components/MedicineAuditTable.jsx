import React from 'react'
import { ClipboardPlus, Check, Eye, ChevronLeft, ChevronRight } from 'lucide-react'
import { STATUS_META, formatINR } from '../data/medicines'
import { useLanguage } from '../context/LanguageContext'

/**
 * Clean spreadsheet-style Drug Inspector Audit Table View (25 rows/page).
 * Handles 5,000+ rows smoothly with crisp monospace alignment.
 */
export function MedicineAuditTable({
  medicines = [],
  mode = 'retail',
  page = 1,
  pageSize = 25,
  onPageChange,
  counterIds,
  onToggleSave,
  onSelectMedicine,
}) {
  const { lang } = useLanguage()
  const totalPages = Math.max(1, Math.ceil(medicines.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const slice = medicines.slice((safePage - 1) * pageSize, safePage * pageSize)

  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#0F5C59]">
          {lang === 'hi' ? 'ड्रग इंस्पेक्टर ऑडिट तालिका दृश्य' : 'Drug Inspector Audit Table View'}
        </span>
        <span className="font-mono text-[11px] text-slate-600 tnum">
          Showing {slice.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, medicines.length)} of {medicines.length} SKUs
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[920px]">
          <thead className="bg-slate-50 border-b border-slate-200 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="py-2.5 px-3">SKU / Brand &amp; Pack</th>
              <th className="py-2.5 px-3">Generic Salt</th>
              <th className="py-2.5 px-3">Manufacturer</th>
              <th className="py-2.5 px-3">Batch / Exp</th>
              <th className="py-2.5 px-3">Schedule</th>
              <th className="py-2.5 px-3">Status &amp; Qty</th>
              {mode === 'hospital' && <th className="py-2.5 px-3 text-right">PTR</th>}
              <th className="py-2.5 px-3 text-right">PTC</th>
              <th className="py-2.5 px-3 text-right">MRP</th>
              <th className="py-2.5 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-[12px]">
            {slice.map((m) => {
              const st = STATUS_META[m.status] || STATUS_META.in_stock
              const saved = counterIds?.has(m.id)
              return (
                <tr key={m.id} className="hover:bg-[#F0FDFA]/60 transition-colors">
                  <td className="py-2.5 px-3">
                    <div className="font-mono text-[10px] text-slate-400">{m.id}</div>
                    <div className="font-semibold text-[#0F172A]">{m.brand}</div>
                    <div className="text-[10.5px] text-slate-500">{m.packSize}</div>
                  </td>
                  <td className="py-2.5 px-3 max-w-[200px] text-[11.5px] text-slate-700">
                    <div className="line-clamp-2">{m.genericSalt}</div>
                  </td>
                  <td className="py-2.5 px-3 text-[11.5px] text-slate-600 whitespace-nowrap">
                    {m.manufacturer}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600 whitespace-nowrap tnum">
                    <div>{m.batchNo}</div>
                    <div className="text-[10px] text-slate-400">Exp {m.expiry || m.expiryDate}</div>
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      m.schedule === 'Sch H1'
                        ? 'bg-[#FDF2F8] border-[#FBCFE8] text-[#9D174D]'
                        : m.schedule === 'Sch H'
                          ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
                          : 'bg-[#F0FDF4] border-[#BBF7D0] text-[#15803D]'
                    }`}>
                      {m.schedule}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${st.pill}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                      {st.short}
                    </span>
                    <span className="ml-1.5 font-mono text-[11px] text-slate-600 tnum">
                      {m.qty ?? m.stockQty ?? 0}
                    </span>
                  </td>
                  {mode === 'hospital' && (
                    <td className="py-2.5 px-3 text-right font-mono text-[11.5px] text-[#1D4ED8] font-semibold whitespace-nowrap tnum">
                      {formatINR(m.ptr)}
                    </td>
                  )}
                  <td className="py-2.5 px-3 text-right font-mono text-[12px] font-bold text-[#0F5C59] whitespace-nowrap tnum">
                    {formatINR(m.ptc)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-[11.5px] text-slate-500 whitespace-nowrap tnum">
                    {formatINR(m.mrp)}
                  </td>
                  <td className="py-2.5 px-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onSelectMedicine?.(m)}
                        aria-label={`View ${m.brand}`}
                        className="p-1.5 rounded-lg border border-slate-200 hover:border-[#0D9488] text-slate-600 hover:text-[#0F5C59] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleSave?.(m)}
                        aria-label={`Save ${m.brand} to Visit List`}
                        className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                          saved
                            ? 'bg-[#F0FDFA] border-[#0D9488] text-[#0F5C59]'
                            : 'border-slate-200 hover:border-[#0D9488] text-slate-600'
                        }`}
                      >
                        {saved ? <Check className="w-3.5 h-3.5" /> : <ClipboardPlus className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="px-4 py-3 bg-[#F8FAFC] border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-mono text-slate-600 tnum">
            Page <strong>{safePage}</strong> of <strong>{totalPages}</strong> ({medicines.length} SKUs)
          </span>
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => onPageChange(Math.max(1, safePage - 1))}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white font-semibold disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Prev
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
              className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white font-semibold disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
