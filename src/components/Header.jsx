import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion'
import {
  ClipboardPlus,
  Menu,
  X,
  ShieldCheck,
  Lock,
  HelpCircle,
} from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'
import { LanguageToggle } from './LanguageUI'

/**
 * Clean seamless scalloped shop-awning edge connecting the white navbar to the Deep Teal Hero.
 */
export function ScallopedAwning() {
  return (
    <div
      aria-hidden="true"
      className="scalloped-awning w-full h-3.5 sm:h-4 pointer-events-none"
    />
  )
}

export function Header({
  store,
  counterCount = 0,
  onOpenCounterList,
}) {
  const { t, lang } = useLanguage()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const { scrollYProgress } = useScroll()
  const progressScale = useSpring(scrollYProgress, { stiffness: 240, damping: 32, restDelta: 0.001 })

  const navLinks = [
    { label: lang === 'hi' ? 'होम' : 'Home', to: '/' },
    { label: lang === 'hi' ? 'दवाइयाँ' : 'Medicines', to: '/categories', match: ['/categories', '/medicines'] },
    { label: lang === 'hi' ? 'PTR / PTC' : 'PTR / PTC', to: '/transparency' },
    { label: t('navHealthCorner'), to: '/health-corner' },
    { label: lang === 'hi' ? 'लाइसेंस व पता' : 'Licence & Visit', to: '/location' },
  ]

  const isActive = (link) => {
    if (link.match) return link.match.includes(pathname)
    return pathname === link.to
  }

  const goFaqs = () => {
    setMobileMenuOpen(false)
    if (pathname !== '/') {
      navigate('/#faqs', { state: { scrollToSection: 'faqs', ts: Date.now() } })
    } else {
      document.getElementById('faqs')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <header className="sticky top-0 z-40 no-print bg-white">
      {/* Slim Compliance Top Bar (#F1F5F9, single line) */}
      <div className="bg-[#F1F5F9] border-b border-slate-200/80 text-slate-600">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-7 flex items-center justify-between gap-2 text-[10px] sm:text-[11px] font-medium">
          <div className="inline-flex items-center gap-1.5 min-w-0 truncate">
            <ShieldCheck className="w-3.5 h-3.5 text-[#0D9488] shrink-0" />
            <span className="truncate">
              {lang === 'hi'
                ? 'यूपी एफएसडीए पंजीकृत फ़ार्मेसी | संदर्भ: FSDA/OC/2026-27/3208 | फ़ॉर्म 20 व 21 | केवल वॉक-इन काउंटर'
                : 'UP FSDA Registered Pharmacy | Ref: FSDA/OC/2026-27/3208 | Form 20 & 21 | Walk-In Billing Counter Only'}
            </span>
          </div>
          <span className="hidden sm:inline font-mono text-[10.5px] font-semibold text-slate-500 shrink-0">
            Lucknow, UP
          </span>
        </div>
      </div>

      {/* Single Clean White Navbar (#FFFFFF, hairline border-b border-slate-200) */}
      <div className="relative bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-3 sm:px-6 h-[60px] sm:h-[64px] flex items-center justify-between gap-3">
          {/* Left: Brand Emblem + Subtitle */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <span className="w-9 h-9 rounded-xl bg-[#0D9488] flex items-center justify-center shadow-sm transition-transform group-hover:scale-105">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" aria-hidden="true">
                <path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6V4z" fill="#FFFFFF" />
              </svg>
            </span>
            <div className="leading-tight">
              <div className="font-display font-extrabold text-[15px] sm:text-[17px] text-[#0F172A] tracking-tight">
                {store?.name || 'ArogyaCare Pharmacy'}
              </div>
              <div className="text-[10px] sm:text-[10.5px] font-medium text-slate-500 hidden sm:block">
                {lang === 'hi' ? 'रिटेल एवं हॉस्पिटल फ़ार्मेसी' : 'Retail Pharmacy • Lucknow'}
              </div>
            </div>
          </Link>

          {/* Center: 5 Calm Text Links (underline active state, zero boxed borders) */}
          <nav className="hidden lg:flex items-center gap-6 text-[13.5px] font-medium" aria-label="Primary navigation">
            {navLinks.map((link) => {
              const active = isActive(link)
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`relative py-5 transition-colors whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0D9488] rounded ${
                    active ? 'text-[#0F5C59] font-bold' : 'text-slate-600 hover:text-[#0F172A]'
                  }`}
                >
                  <span>{link.label}</span>
                  {active && (
                    <motion.span
                      layoutId="main-nav-underline"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="absolute bottom-0 inset-x-0 h-[2.5px] rounded-full bg-[#0D9488]"
                    />
                  )}
                </Link>
              )
            })}
          </nav>

          {/* Right: Visit List + FAQs + Owner Panel + Clickable LanguageToggle */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenCounterList}
              aria-label={t('visitList')}
              className="relative inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-slate-700 hover:bg-slate-100 text-xs font-semibold transition-colors cursor-pointer"
            >
              <ClipboardPlus className="w-4 h-4 text-[#0D9488]" />
              <span className="hidden sm:inline">{t('visitList')}</span>
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#0F5C59] text-white text-[10px] font-bold flex items-center justify-center tnum">
                {counterCount}
              </span>
            </button>

            <button
              type="button"
              onClick={goFaqs}
              className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-slate-600 hover:text-[#0F172A] hover:bg-slate-100 text-xs font-semibold transition-colors cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>{t('faqs')}</span>
            </button>

            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-slate-200 hover:border-[#0D9488] text-slate-700 hover:text-[#0F5C59] text-xs font-semibold transition-colors"
            >
              <Lock className="w-3 h-3 text-[#0D9488]" />
              <span>{lang === 'hi' ? 'एडमिन' : 'Owner Panel'}</span>
            </Link>

            <LanguageToggle
              idSuffix="desktop"
              className="!bg-[#0F5C59] hover:!bg-[#0D9488] !border-[#0F5C59]"
            />

            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Open menu"
              className="lg:hidden w-8 h-8 rounded-full border border-slate-200 text-slate-700 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Hairline scroll-progress bar */}
        <motion.div
          style={{ scaleX: progressScale, transformOrigin: '0% 50%' }}
          className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#0D9488]"
        />
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden overflow-hidden bg-white border-b border-slate-200 shadow-lg"
          >
            <div className="p-4 space-y-1.5 text-sm font-semibold text-[#0F172A]">
              {navLinks.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-3 py-2 rounded-xl text-[13px] ${
                    isActive(l) ? 'bg-[#F0FDFA] text-[#0F5C59] font-bold' : 'hover:bg-slate-50'
                  }`}
                >
                  {l.label}
                </Link>
              ))}
              <button
                type="button"
                onClick={goFaqs}
                className="w-full text-left block px-3 py-2 rounded-xl hover:bg-slate-50 text-[13px]"
              >
                {t('faqs')}
              </button>
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl hover:bg-slate-50 text-[13px] text-[#0F5C59]"
              >
                {lang === 'hi' ? 'एडमिन पैनल (Owner Panel)' : 'Owner Panel (/admin)'}
              </Link>
              <Link
                to="/super-admin"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-xl hover:bg-slate-50 text-[13px] text-[#1D4ED8]"
              >
                Super-Admin Console
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
