import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, PhoneCall } from 'lucide-react'
import { DoodleWallpaper } from './DoodleWallpaper'
import { useLanguage } from '../context/LanguageContext'

export function Footer({ store }) {
  const { t } = useLanguage()
  const [alertEmail, setAlertEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (!alertEmail.trim()) return
    setSubscribed(true)
    setAlertEmail('')
    setTimeout(() => setSubscribed(false), 3000)
  }

  return (
    <footer className="no-print">
      {/* 5-Column Neutral Cool Gray Footer (#F3F4F6) with subtle neutral doodles */}
      <div className="relative isolate overflow-x-clip bg-[#F3F4F6] border-t border-[#E2E8F0] text-[#475569]">
        <DoodleWallpaper color="#64748B" opacity={0.07} parallax={12} />
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8">
          {/* Col 1: PHARMACY */}
          <div className="space-y-3">
            <h3 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#0F172A]">
              {t('footerPharmacy')}
            </h3>
            <ul className="space-y-2 text-[12.5px]">
              <li><Link to="/" className="hover:text-[#0A5C61]">Home Portal</Link></li>
              <li><Link to="/location" className="hover:text-[#0A5C61]">Store Locator</Link></li>
              <li><a href="/#compliance-bento" className="hover:text-[#0A5C61]">Pharmacist On Duty</a></li>
              <li><a href="/#faqs" className="hover:text-[#0A5C61]">FAQs &amp; Help</a></li>
              <li><Link to="/admin" className="hover:text-[#0A5C61]">Owner Admin Panel</Link></li>
            </ul>
          </div>

          {/* Col 2: COMPLIANCE & POLICIES */}
          <div className="space-y-3">
            <h3 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#0F172A]">
              {t('footerCompliance')}
            </h3>
            <ul className="space-y-2 text-[12.5px]">
              <li><span className="font-mono text-[11px] text-[#0F172A]">F-20: {store.form20Number}</span></li>
              <li><span className="font-mono text-[11px] text-[#0F172A]">F-21: {store.form21Number}</span></li>
              <li><span className="font-mono text-[11px] text-[#0A5C61]">UPPC: {store.pharmacist.uppcId}</span></li>
              <li><span className="text-[11.5px]">Walk-in billing desk only</span></li>
              <li><span className="text-[11.5px]">No online sales or Rx upload</span></li>
            </ul>
          </div>

          {/* Col 3: CATALOG */}
          <div className="space-y-3">
            <h3 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#0F172A]">
              {t('footerCatalog')}
            </h3>
            <ul className="space-y-2 text-[12.5px]">
              <li><Link to="/categories" className="hover:text-[#0A5C61]">All Categories</Link></li>
              <li><a href="/#catalog-section" className="hover:text-[#0A5C61]">20+ Medicines Explorer</a></li>
              <li><a href="/#price-watch" className="hover:text-[#0A5C61]">Weekly Price-Watch</a></li>
              <li><Link to="/health-corner" className="hover:text-[#0A5C61]">Health Corner Library</Link></li>
              <li><Link to="/super-admin" className="hover:text-[#0A5C61]">Super-Admin Console</Link></li>
            </ul>
          </div>

          {/* Col 4: CONNECT */}
          <div className="space-y-3">
            <h3 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#0F172A]">
              {t('footerConnect')}
            </h3>
            <div className="space-y-2 text-[12px]">
              <div className="text-[#0F172A] font-semibold">{store.name}</div>
              <div className="leading-snug">
                {store.addressLine1}, {store.addressLine2}, {store.city} – {store.pincode}
              </div>
              <a href={`tel:${store.phone.replace(/\s+/g, '')}`} className="block font-mono font-bold text-[#0A5C61] hover:underline tnum">
                {store.phone}
              </a>
              <div className="text-[11px]">Mon–Sat: 7:30 AM – 11:00 PM</div>
            </div>
          </div>

          {/* Col 5: WEEKLY STOCK ALERTS */}
          <div className="col-span-2 sm:col-span-1 space-y-3">
            <h3 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#0F172A]">
              {t('footerAlerts')}
            </h3>
            <p className="text-[12px] leading-relaxed">
              Get a polite weekly notification when our ERP stock audit is refreshed (no promotional spam).
            </p>
            <form onSubmit={handleSubscribe} className="flex items-center border-b-2 border-[#0A5C61]/40 focus-within:border-[#0D9488] pb-1.5">
              <input
                type="email"
                value={alertEmail}
                onChange={(e) => setAlertEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 bg-transparent text-xs text-[#0F172A] placeholder:text-ink-400 focus:outline-none min-w-0"
              />
              <button
                type="submit"
                aria-label="Subscribe to weekly stock alerts"
                className="w-8 h-8 rounded-full bg-[#CCFBF1] hover:bg-[#0D9488] text-[#0A5C61] hover:text-white flex items-center justify-center transition-colors shrink-0 ml-2"
              >
                {subscribed ? <Check className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
            {subscribed && (
              <div className="text-[11px] font-semibold text-[#15803D]">
                Demo alert preference noted!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Deep Pine Bottom Legal Bar (#093C39) */}
      <div className="bg-[#093C39] text-teal-50">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col gap-2 text-[11px]">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-flex items-center gap-1.5 font-mono text-[#CCFBF1]">
                <PhoneCall className="w-3.5 h-3.5" />
                {store.drugHelpline}
              </span>
              <span className="hidden md:inline text-white/30">|</span>
              <span className="font-mono text-white/90">
                UP FSDA Ref: {store.fsdaOrderRef} • GSTIN: {store.gstin}
              </span>
            </div>
            <div className="font-semibold text-white/90">
              Informational Portal Only • DPCO, 2013 Aware
            </div>
          </div>
          <div className="text-[10.5px] text-teal-100/80 border-t border-white/15 pt-2 flex flex-col md:flex-row md:items-center justify-between gap-1">
            <span>Educational prototype using sample pharmacy data — no online sale, payment, or delivery of medicines. {t('footerAdvisory')}</span>
            <span className="shrink-0">© {new Date().getFullYear()} {store.name}, Lucknow</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
