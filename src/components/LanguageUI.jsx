import React from 'react'
import { useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Globe, X } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'

export function LanguageToggle({ className = '', idSuffix = 'desktop' }) {
  const { lang, setLang } = useLanguage()
  const nextLang = lang === 'en' ? 'hi' : 'en'

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.95 }}
      onClick={() => setLang(nextLang)}
      aria-label="Switch language (English / Hindi)"
      title="Switch language"
      className={`inline-flex items-center gap-0.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/35 p-0.5 text-[11px] font-bold cursor-pointer select-none transition-colors ${className}`}
    >
      <Globe className="w-3.5 h-3.5 text-[#CCFBF1] ml-1.5 mr-0.5 shrink-0" />
      {[
        { id: 'en', label: 'EN' },
        { id: 'hi', label: 'हिं' },
      ].map((opt) => {
        const active = lang === opt.id
        return (
          <span
            key={opt.id}
            className={`relative px-2 py-0.5 rounded-full transition-colors ${
              active ? 'text-[#064E4B]' : 'text-white/95'
            }`}
          >
            {active && (
              <motion.span
                layoutId={`lang-toggle-active-pill-${idSuffix}`}
                transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                className="absolute inset-0 rounded-full bg-white shadow-sm"
              />
            )}
            <span className="relative z-10">{opt.label}</span>
          </span>
        )
      })}
    </motion.button>
  )
}

/**
 * Non-blocking Language Prompt shown on EVERY fresh load/reload (suppressed on /admin & /super-admin).
 * NO dark backdrop — Form 20/21 & Pharmacist photo remain completely visible on 360px mobile!
 */
export function LanguagePrompt() {
  const { pathname } = useLocation()
  const { lang, setLang, showLangPrompt, closeLangPrompt } = useLanguage()
  const suppressed = pathname.startsWith('/admin') || pathname.startsWith('/super-admin')

  return (
    <AnimatePresence>
      {showLangPrompt && !suppressed && (
        <motion.div
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 24, opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          style={{ bottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
          className="no-print fixed inset-x-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-auto sm:min-w-[500px] sm:max-w-[660px] z-[70] rounded-2xl bg-white border-2 border-[#0D9488] shadow-2xl px-3.5 py-2.5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4">
            <div className="flex items-center justify-between sm:justify-start gap-2.5 min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-7 h-7 rounded-full bg-[#DCF7F1] text-[#0D9488] flex items-center justify-center shrink-0">
                  <Globe className="w-4 h-4" />
                </span>
                <span className="font-display text-xs sm:text-[13px] font-extrabold text-[#0F172A] truncate">
                  Choose your language • अपनी भाषा चुनें
                </span>
              </div>
              <button
                type="button"
                onClick={closeLangPrompt}
                aria-label="Close language prompt"
                className="sm:hidden p-1 rounded-full text-ink-400 hover:bg-ink-100 hover:text-ink-800 shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0D9488]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setLang('en')}
                className={`flex-1 sm:flex-none py-1.5 px-3.5 rounded-full text-xs font-extrabold border transition-colors whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0D9488] ${
                  lang === 'en'
                    ? 'bg-[#0D9488] border-[#0D9488] text-white shadow-sm'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A] hover:border-[#0D9488]'
                }`}
              >
                English
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setLang('hi')}
                className={`flex-1 sm:flex-none py-1.5 px-3.5 rounded-full text-xs font-extrabold border transition-colors whitespace-nowrap focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0D9488] ${
                  lang === 'hi'
                    ? 'bg-[#0D9488] border-[#0D9488] text-white shadow-sm'
                    : 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1D4ED8] hover:border-[#2563EB]'
                }`}
              >
                हिंदी
              </motion.button>
              <button
                type="button"
                onClick={closeLangPrompt}
                aria-label="Close language prompt"
                className="hidden sm:inline-flex p-1 rounded-full text-ink-400 hover:bg-ink-100 hover:text-ink-800 shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0D9488]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
