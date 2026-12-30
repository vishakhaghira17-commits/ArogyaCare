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
          initial={{ y: 80, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 80, opacity: 0, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
          className="no-print fixed inset-x-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-[460px] z-[60] rounded-2xl bg-white border-2 border-[#0D9488] shadow-[0_24px_60px_rgba(15,23,42,0.28)] px-4 py-3.5"
        >
          <button
            type="button"
            onClick={closeLangPrompt}
            aria-label="Close language prompt"
            className="absolute top-2.5 right-2.5 p-1 rounded-full text-ink-400 hover:bg-ink-100 hover:text-ink-800"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-start gap-3 pr-6">
            <span className="w-9 h-9 rounded-full bg-[#DCF7F1] text-[#0D9488] flex items-center justify-center shrink-0 mt-0.5">
              <Globe className="w-5 h-5" />
            </span>
            <div className="space-y-2.5 flex-1">
              <div className="leading-tight">
                <div className="font-display text-sm font-extrabold text-[#0F172A]">
                  Choose your language • अपनी भाषा चुनें
                </div>
                <div className="text-[11px] text-[#475569] mt-0.5">
                  Switch anytime from the header EN | हिं toggle
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setLang('en')}
                  className={`py-2 px-3 rounded-xl text-xs font-extrabold border transition-colors ${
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
                  className={`py-2 px-3 rounded-xl text-xs font-extrabold border transition-colors ${
                    lang === 'hi'
                      ? 'bg-[#0D9488] border-[#0D9488] text-white shadow-sm'
                      : 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1D4ED8] hover:border-[#2563EB]'
                  }`}
                >
                  हिंदी (Hindi)
                </motion.button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
