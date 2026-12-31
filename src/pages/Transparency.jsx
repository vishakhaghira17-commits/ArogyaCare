import React, { useMemo } from 'react'
import { ShieldCheck, Percent, Pill, PackageCheck } from 'lucide-react'
import { PageHeaderStrip } from '../components/PageHeaderStrip'
import {
  VerificationPulseStrip,
  BillDecoderBand,
  SaltComparatorBand,
} from '../components/ChampionshipBands'
import { RollingNumber } from '../components/MotionPrimitives'
import { useLanguage } from '../context/LanguageContext'

export function Transparency({ store, medicines, auditLog, mode, onSelectMedicine }) {
  const { lang } = useLanguage()

  const summary = useMemo(() => {
    const total = medicines.length || 1
    const inStock = medicines.filter((m) => m.status === 'in_stock').length
    const rxCount = medicines.filter((m) => m.schedule !== 'OTC').length
    const otcCount = medicines.length - rxCount
    const avgBelowMrp =
      medicines.reduce((sum, m) => sum + (m.mrp > 0 ? ((m.mrp - m.ptc) / m.mrp) * 100 : 0), 0) / total
    return {
      total: medicines.length,
      inStock,
      inStockPct: Math.round((inStock / total) * 100),
      rxCount,
      otcCount,
      avgBelowMrp: avgBelowMrp.toFixed(1),
    }
  }, [medicines])

  return (
    <main className="bg-white min-h-screen">
      <PageHeaderStrip
        title={lang === 'hi' ? 'मूल्य व ऑडिट पारदर्शिता' : 'Price & Audit Transparency'}
        subtitle={
          lang === 'hi'
            ? '7-दिवसीय सत्यापन इतिहास, PTR बनाम PTC बनाम MRP बिल डिकोडर और समान साल्ट तुलना (केवल सूचनात्मक)।'
            : '7-day weekly verification history, PTR vs. PTC vs. MRP Bill Decoder, and generic salt comparison — strictly informational.'
        }
        counts={{ inStock: summary.inStock, total: summary.total }}
      />

      {/* Patient-Safe Stock & Price Summary (ZERO private profit/revenue figures!) */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 pt-8 pb-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {[
            { label: lang === 'hi' ? 'कुल दवाइयाँ (SKUs)' : 'Total SKUs Tracked', val: summary.total, suffix: '', icon: PackageCheck, tone: 'text-[#0F5C59] bg-[#F0FDFA] border-[#99F6E4]' },
            { label: lang === 'hi' ? 'उपलब्ध स्टॉक दर' : 'In-Stock Availability', val: summary.inStockPct, suffix: '%', icon: ShieldCheck, tone: 'text-[#15803D] bg-[#F0FDF4] border-[#BBF7D0]' },
            { label: lang === 'hi' ? 'Rx बनाम OTC अनुपात' : 'Rx vs. OTC Split', valText: `${summary.rxCount} / ${summary.otcCount}`, icon: Pill, tone: 'text-[#1D4ED8] bg-[#EFF6FF] border-[#BFDBFE]' },
            { label: lang === 'hi' ? 'औसत % MRP से कम' : 'Avg. % Below MRP', valText: `${summary.avgBelowMrp}%`, icon: Percent, tone: 'text-[#9D174D] bg-[#FDF2F8] border-[#FBCFE8]' },
          ].map((kpi) => {
            const Icon = kpi.icon
            return (
              <div key={kpi.label} className={`rounded-2xl border p-4 flex items-center gap-3 ${kpi.tone}`}>
                <span className="w-10 h-10 rounded-xl bg-white/80 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </span>
                <div>
                  <div className="font-display text-xl sm:text-2xl font-extrabold font-mono tnum leading-none">
                    {kpi.valText ? kpi.valText : (
                      <>
                        <RollingNumber value={kpi.val} />
                        {kpi.suffix}
                      </>
                    )}
                  </div>
                  <div className="text-[11px] font-semibold opacity-85 mt-1">{kpi.label}</div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* 7-Day Verification Pulse */}
      <VerificationPulseStrip auditLog={auditLog} />

      {/* Delayed Liquid-Filled PTR/PTC/MRP Bill Decoder */}
      <div className="mt-8">
        <BillDecoderBand medicines={medicines} />
      </div>

      {/* Salt-to-Brand Comparator */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 py-12">
        <SaltComparatorBand
          medicines={medicines}
          mode={mode}
          onSelectMedicine={onSelectMedicine}
        />
      </section>
    </main>
  )
}
