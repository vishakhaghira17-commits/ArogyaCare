import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, ShieldCheck } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'

/**
 * Calm #F8FAFC sub-page header with "← Back to Overview", crisp title,
 * 1-line subtitle, and right-aligned compliance/status pills.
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
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F5C59] hover:text-[#0D9488] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{lang === 'hi' ? 'ओवरव्यू पर वापस जाएँ' : 'Back to Overview'}</span>
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">{subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {counts && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#0F172A] font-mono tnum">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
              {lang === 'hi' ? 'उपलब्ध' : 'In Stock'} {counts.inStock} / {counts.total}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0FDFA] border border-[#99F6E4] text-[#0F5C59] text-xs font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            {lang === 'hi' ? 'सत्यापित · अपडेटेड' : 'Compliant · Updated'}
          </span>
          {rightSlot}
        </div>
      </div>
    </div>
  )
}
