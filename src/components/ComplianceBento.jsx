import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ShieldCheck,
  Award,
  MapPin,
  Phone,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Store,
  Building2,
  Copy,
  Check,
} from 'lucide-react'
import { daysSince, formatDisplayDate } from '../data/medicines'
import { RollingNumber, ElasticTabGroup, useIsDesktopPointer } from './MotionPrimitives'
import { DoodleWallpaper } from './DoodleWallpaper'
import { useLanguage } from '../context/LanguageContext'

function FloatingBox({ children, className = '', yFrames, xFrames, duration, delay = 0 }) {
  const reduce = useReducedMotion()
  const isDesktop = useIsDesktopPointer()
  const [paused, setPaused] = useState(false)

  const animate =
    reduce || paused
      ? { y: 0, x: 0 }
      : isDesktop
        ? { y: yFrames, x: xFrames }
        : { y: yFrames.map((v) => Math.max(-3, Math.min(3, v))), x: 0 }

  return (
    <motion.div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      animate={animate}
      transition={
        reduce || paused
          ? { duration: 0.25 }
          : { duration, delay, ease: 'easeInOut', repeat: Infinity }
      }
      className={`h-full will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  )
}

export function ComplianceBento({ store, counts, mode, setMode, onOpenQrQuick }) {
  const { t } = useLanguage()
  const [phoneCopied, setPhoneCopied] = useState(false)
  const ageDays = daysSince(store.lastUpdatedAt)
  const isFresh = ageDays <= 7
  const inStockPct = counts.total ? Math.round((counts.inStock / counts.total) * 100) : 0
  const lowPct = counts.total ? Math.round((counts.lowStock / counts.total) * 100) : 0
  const outPct = counts.total ? Math.max(0, 100 - inStockPct - lowPct) : 0

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(store.phone)
    } catch { /* ignore */ }
    setPhoneCopied(true)
    window.setTimeout(() => setPhoneCopied(false), 1800)
  }

  return (
    <section
      id="compliance-bento"
      className="relative isolate overflow-x-clip bg-[#DCF7F1] border-b-2 border-[#0D9488] pt-2 pb-3.5 sm:pt-4 sm:pb-6"
      aria-label="UP FSDA Compliance Verification"
    >
      <DoodleWallpaper color="#0D9488" opacity={0.15} parallax={18} />

      <div className="max-w-[1400px] mx-auto px-3 sm:px-6 lg:px-8 space-y-3">
        {/* Heading + Live Retail / Hospital Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0D9488] shrink-0" />
            <h2 className="font-display text-sm sm:text-base font-extrabold text-[#064E4B] tracking-tight">
              {t('complianceHeading')}
            </h2>
            <span className="hidden md:inline text-xs text-[#0A5C61]/80 font-medium">
              • {store.fsdaOrderRef}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {setMode && (
              <ElasticTabGroup
                tabs={[
                  { id: 'retail', label: t('retailMode'), icon: Store },
                  { id: 'hospital', label: t('hospitalMode'), icon: Building2 },
                ]}
                activeId={mode}
                onChange={setMode}
                pillClassName={mode === 'hospital' ? 'bg-[#DBEAFE] rounded-full' : 'bg-[#CCFBF1] rounded-full'}
                trackClassName="bg-white border border-[#99F6E4] rounded-full p-0.5 shadow-sm"
                activeTextClass={mode === 'hospital' ? 'text-[#1D4ED8]' : 'text-[#064E4B]'}
                inactiveTextClass="text-[#475569] hover:text-[#0F172A]"
                tabClassName="px-2.5 py-1 text-[11px] font-bold rounded-full"
              />
            )}
            <Link
              to="/location"
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/85 border border-[#99F6E4] text-[#066A63] font-bold hover:bg-white transition-colors"
            >
              <MapPin className="w-3 h-3" />
              <span>{t('directions')}</span>
            </Link>
          </div>
        </div>

        {/* 3 Floating / Drifting Compliance Strip Boxes (out-of-sync gentle motion, pause on hover) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-2.5 sm:gap-3.5 items-stretch">
          {/* Box 1: Drug Licence Details (ZERO truncation on GST & Lucknow address!) */}
          <FloatingBox
            className="lg:col-span-5"
            yFrames={[0, -6, 0, 3, 0]}
            xFrames={[0, 2, 0, -2, 0]}
            duration={5.8}
          >
            <div className="relative compliance-sheen overflow-hidden h-full rounded-xl sm:rounded-2xl bg-white border border-[#99F6E4] shadow-card hover:shadow-cardHover transition-shadow p-3 sm:p-4 flex flex-col justify-between gap-2 sm:gap-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#E6FAF7] text-[#066A63] border border-[#99F6E4] text-[10px] font-bold uppercase tracking-wide">
                    <ShieldCheck className="w-3 h-3 shrink-0" />
                    <span>{t('licenceLabel')}</span>
                  </div>
                  <h3 className="font-display text-base sm:text-lg font-extrabold text-[#0F172A] mt-1 leading-tight">
                    {store.name}
                  </h3>
                  <p className="text-xs text-[#475569] mt-0.5">
                    {t('licenceHolder')}:{' '}
                    <span className="font-bold text-[#0F172A]">{store.licenceHolder}</span>
                  </p>
                </div>

                {/* FULL GSTIN — never clipped */}
                <span className="px-2.5 py-1 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[10.5px] font-mono font-semibold text-[#0F172A] whitespace-nowrap">
                  GSTIN: {store.gstin}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="rounded-xl bg-[#F5F8F8] border border-[#E2E8F0] p-2.5">
                  <div className="flex items-center justify-between text-[10.5px] text-[#475569] font-semibold">
                    <span>{t('form20')}</span>
                    <span className="text-[#16A34A] font-bold">Valid</span>
                  </div>
                  <div className="font-mono text-[11.5px] font-bold text-[#0F172A] mt-0.5 break-all">
                    {store.form20Number}
                  </div>
                  <div className="text-[10.5px] text-[#475569] mt-0.5">
                    {t('validUpto')}: <strong className="text-[#0F172A]">{store.form20ValidUpto}</strong>
                  </div>
                </div>

                <div className="rounded-xl bg-[#F5F8F8] border border-[#E2E8F0] p-2.5">
                  <div className="flex items-center justify-between text-[10.5px] text-[#475569] font-semibold">
                    <span>{t('form21')}</span>
                    <span className="text-[#16A34A] font-bold">Valid</span>
                  </div>
                  <div className="font-mono text-[11.5px] font-bold text-[#0F172A] mt-0.5 break-all">
                    {store.form21Number}
                  </div>
                  <div className="text-[10.5px] text-[#475569] mt-0.5">
                    {t('validUpto')}: <strong className="text-[#0F172A]">{store.form21ValidUpto}</strong>
                  </div>
                </div>
              </div>

              {/* Stacked Address + Phone rows — zero orphaned pincode or cramped side-by-side layout */}
              <div className="pt-2.5 border-t border-ink-100 flex flex-col gap-1.5 text-[11.5px]">
                <div className="flex items-start gap-1.5 text-[#334155] whitespace-normal break-words">
                  <MapPin className="w-3.5 h-3.5 text-[#0D9488] shrink-0 mt-0.5" />
                  <span>
                    {store.addressLine1}, {store.addressLine2}, {store.city}, {store.state}&nbsp;–&nbsp;{store.pincode}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${store.phone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-1.5 font-mono font-bold text-[#066A63] hover:underline tnum"
                  >
                    <Phone className="w-3.5 h-3.5 shrink-0" />
                    <span>{store.phone}</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    aria-label="Copy pharmacy phone number"
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#0D9488] text-[10px] font-semibold text-[#475569] hover:text-[#066A63] transition-colors cursor-pointer"
                  >
                    {phoneCopied ? <Check className="w-3 h-3 text-[#16A34A]" /> : <Copy className="w-3 h-3" />}
                    <span>{phoneCopied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            </div>
          </FloatingBox>

          {/* Box 2: Duty Pharmacist Verification Card (always visible above fold on 360px) */}
          <FloatingBox
            className="lg:col-span-3"
            yFrames={[0, 4, 0, -7, 0]}
            xFrames={[0, -2, 0, 2, 0]}
            duration={6.4}
            delay={0.4}
          >
            <div className="relative compliance-sheen overflow-hidden h-full rounded-xl sm:rounded-2xl bg-white border border-[#99F6E4] shadow-card hover:shadow-cardHover transition-shadow p-3 sm:p-4 flex flex-col justify-between gap-2 sm:gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#066A63]">
                  <Award className="w-3.5 h-3.5 text-[#0D9488]" />
                  {t('dutyPharmacist')}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#DCFCE7] border border-[#86EFAC] text-[#15803D] text-[10px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
                  {t('onDuty')}
                </span>
              </div>

              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="relative shrink-0">
                  <img
                    src={store.pharmacist.photoUrl}
                    alt={`Registered Pharmacist ${store.pharmacist.name}`}
                    className="w-[54px] h-[66px] sm:w-[70px] sm:h-[86px] rounded-lg sm:rounded-xl object-cover object-top border-2 border-[#CCFBF1] shadow-sm bg-ink-100"
                  />
                  <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#0D9488] text-white flex items-center justify-center ring-2 ring-white">
                    <CheckCircle2 className="w-3 h-3" />
                  </span>
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-[15.5px] font-extrabold text-[#0F172A] leading-snug">
                    {store.pharmacist.name}
                  </h3>
                  <p className="text-[11px] text-[#475569] font-medium">
                    {store.pharmacist.qualification}
                  </p>
                  <div className="mt-1.5 inline-flex flex-col px-2 py-1 rounded-lg bg-[#E6FAF7] border border-[#99F6E4]">
                    <span className="text-[9px] font-bold text-[#066A63] uppercase tracking-wider">
                      {t('uppcReg')}
                    </span>
                    <span className="font-mono text-[11.5px] font-bold text-[#0F172A]">
                      {store.pharmacist.uppcId}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-ink-100 flex flex-wrap items-center justify-between gap-1 text-[10.5px] text-[#475569]">
                <span className="font-medium">09:00 AM–09:00 PM</span>
                <span className="font-bold text-[#0F172A]">Thru {store.pharmacist.validUpto}</span>
              </div>
            </div>
          </FloatingBox>

          {/* Box 3: Freshness Timestamp + Counter QR + Live Inventory Snapshot */}
          <FloatingBox
            className="md:col-span-2 lg:col-span-4"
            yFrames={[0, -5, 0, 4, 0]}
            xFrames={[0, 2, 0, -1.5, 0]}
            duration={5.2}
            delay={0.8}
          >
            <div className="relative compliance-sheen overflow-hidden h-full rounded-2xl bg-white border border-[#99F6E4] shadow-card hover:shadow-cardHover transition-shadow p-4 flex flex-col justify-between gap-3">
              {/* Top Weekly Timestamp + QR button */}
              <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-ink-100">
                <div className="min-w-0">
                  <div
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border verified-sweep ${
                      isFresh
                        ? 'bg-[#16A34A] text-white border-[#16A34A]'
                        : 'bg-[#DC2626] text-white border-[#DC2626]'
                    }`}
                  >
                    {isFresh ? <CheckCircle2 className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
                    <span>{isFresh ? t('updatedWithin7') : t('updateOverdue')}</span>
                  </div>
                  <div className="font-mono text-[12.5px] font-bold text-[#0F172A] mt-1.5 tnum">
                    {formatDisplayDate(store.lastUpdatedAt)}
                  </div>
                  <div
                    className="text-[10.5px] text-[#475569] mt-0.5 flex items-center gap-1 min-w-0"
                    title={store.erpSource}
                  >
                    <RefreshCw className="w-3 h-3 shrink-0" />
                    <span className="truncate max-w-[210px]">{store.erpSource}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenQrQuick}
                  className="shrink-0 px-2.5 py-1.5 rounded-xl bg-[#066A63] hover:bg-[#0D9488] text-white text-[11px] font-bold transition-colors shadow-sm"
                >
                  {t('counterQr')}
                </button>
              </div>

              {/* Rolling Number Ticker Live Inventory Snapshot */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#475569]">
                    {t('liveInventory')}
                  </span>
                  <span className="text-[11px] font-bold text-[#0D9488] tnum">
                    {inStockPct}% Available
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-1.5 text-center">
                  {[
                    { label: t('total'), value: counts.total, color: 'text-[#0F172A]', bg: 'bg-[#F5F8F8]' },
                    { label: t('inStock'), value: counts.inStock, color: 'text-[#15803D]', bg: 'bg-[#DCFCE7]' },
                    { label: t('low'), value: counts.lowStock, color: 'text-[#B45309]', bg: 'bg-[#FEF3C7]' },
                    { label: t('out'), value: counts.outOfStock, color: 'text-[#B91C1C]', bg: 'bg-[#FEE2E2]' },
                  ].map((kpi) => (
                    <div key={kpi.label} className={`rounded-lg sm:rounded-xl py-1.5 sm:py-2 px-1 ${kpi.bg}`}>
                      <div className={`font-display text-[15px] sm:text-lg font-extrabold leading-none ${kpi.color}`}>
                        <RollingNumber value={kpi.value} />
                      </div>
                      <div className="text-[9.5px] font-bold text-[#475569] mt-1">{kpi.label}</div>
                    </div>
                  ))}
                </div>

                <div className="mt-2.5 h-1.5 rounded-full overflow-hidden bg-ink-100 flex">
                  <div style={{ width: `${inStockPct}%` }} className="bg-[#16A34A] transition-all duration-500" />
                  <div style={{ width: `${lowPct}%` }} className="bg-[#F59E0B] transition-all duration-500" />
                  <div style={{ width: `${outPct}%` }} className="bg-[#DC2626] transition-all duration-500" />
                </div>
              </div>
            </div>
          </FloatingBox>
        </div>
      </div>
    </section>
  )
}
