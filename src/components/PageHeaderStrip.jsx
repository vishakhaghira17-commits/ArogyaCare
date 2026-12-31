import React from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, CheckCircle2, ShieldCheck } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'

/**
 * Original ArogyaCare left-accented sub-page header card with subtle breadcrumb ("Home › Page").
 */
export function PageHeaderStrip({
  title,
  subtitle,
  counts,
  rightSlot,
}) {
  const { lang } = useLanguage()
  return (
    <div className="bg-[#F8FAFC] border-b border-slate-200 py-5 sm:py-6">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6">
        <div className="rounded-2xl bg-white border border-slate-200 border-l-4 border-l-[#0D9488] shadow-sm px-5 py-4 sm:px-6 sm:py-5 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1">
            <nav className="flex items-center gap-1.5 text-xs text-slate-500" aria-label="Breadcrumb">
              <Link
                to="/"
                className="font-medium text-[#0F5C59] hover:text-[#0D9488] transition-colors"
              >
                {lang === 'hi' ? 'होम' : 'Home'}
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="font-semibold text-slate-700">{title}</span>
            </nav>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">{subtitle}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {counts && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F8FAFC] border border-slate-200 text-xs font-bold text-[#0F172A] font-mono tnum">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                {lang === 'hi' ? 'उपलब्ध' : 'In Stock'} {counts.inStock} / {counts.total}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0FDFA] border border-[#99F6E4] text-[#0F5C59] text-xs font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              {lang === 'hi' ? 'सत्यापित · अपडेटेड' : 'UP FSDA Verified'}
            </span>
            {rightSlot}
          </div>
        </div>
      </div>
    </div>
  )
}
