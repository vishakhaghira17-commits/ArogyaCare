import React, { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Phone,
  HelpCircle,
  X,
  Search,
  Plus,
  Minus,
  MessageCircleQuestion,
} from 'lucide-react'
import { MagneticButton } from './MotionPrimitives'
import { useLanguage } from '../context/LanguageContext'

const QUICK_FAQS = [
  {
    q: 'How does the Counter Reference List work?',
    a: 'Tap "Save to Visit List" on any medicine card to keep a checklist locally on your phone. Show the list or WhatsApp inquiry copy at our Hazratganj counter — strictly informational, with zero online payment or ordering.',
  },
  {
    q: 'How can I verify Form 20/21 licences and the pharmacist?',
    a: 'Form 20 (Retail) & Form 21 (Schedule C/C1/X) numbers, validity dates, and our duty registered pharmacist photo with UPPC ID appear in the Ice Mint compliance strip at the top of Home and on the printed Counter QR standee.',
  },
  {
    q: 'When was stock availability last updated?',
    a: 'The live green badge shows the exact date and time of the latest weekly ERP CSV upload. Green means updated within 7 days; Amber/Red flags an overdue update.',
  },
  {
    q: 'What is Generic Salt matching?',
    a: 'Open any medicine card to view stocked brands sharing the identical active salt molecule and strength. Confirm any substitution with your physician or duty B.Pharm pharmacist.',
  },
  {
    q: 'What is the difference between PTR, PTC, and MRP?',
    a: 'PTR is the Wholesale Purchase Price, PTC is the Consumer/In-Patient counter price, and MRP is the statutory Maximum Retail Price. Switch to Hospital Mode in the compliance strip to compare all three alongside % below MRP.',
  },
  {
    q: 'What if a medicine is Low Stock or Out of Stock?',
    a: 'Open the medicine drawer to check estimated restock ETA, leave an optional informational callback number, or browse Same-Salt In-Stock Alternatives immediately.',
  },
  {
    q: 'What are the Lucknow store timings and location?',
    a: 'Shop No. 14, Shahnajaf Road, Opp. Civil Hospital Gate No. 2, Hazratganj, Lucknow – 226001. Open Mon–Sat 07:30 AM – 11:00 PM, Sun 08:30 AM – 10:00 PM, plus night emergency window via bell.',
  },
]

export function FloatingHelpCall({ store, hidden = false, onNotify }) {
  const { t } = useLanguage()
  const [faqOpen, setFaqOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [expandedIdx, setExpandedIdx] = useState(0)

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return QUICK_FAQS
    return QUICK_FAQS.filter(
      (f) => f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q)
    )
  }, [search])

  const handleCall = () => {
    setMobileMenuOpen(false)
    try {
      navigator.clipboard?.writeText(store.phone)
    } catch { /* ignore */ }
    onNotify?.(`Stock inquiry helpline copied: ${store.phone}`)
    window.location.href = `tel:${store.phone.replace(/\s+/g, '')}`
  }

  return (
    <>
      <AnimatePresence>
        {!hidden && !faqOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.92 }}
            transition={{ duration: 0.2 }}
            className="no-print fixed right-4 z-40"
            style={{ bottom: 'max(1.25rem, env(safe-area-inset-bottom))' }}
          >
            {/* Desktop Paired Pills */}
            <div className="hidden sm:flex items-center gap-2">
              <MagneticButton
                strength={0.18}
                onClick={() => setFaqOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#0A5C61] hover:bg-[#064E4B] text-white text-xs font-bold shadow-popover border border-white/15 transition-colors"
              >
                <HelpCircle className="w-4 h-4 text-[#99F6E4]" />
                <span>{t('faqs')}</span>
              </MagneticButton>
              <MagneticButton
                strength={0.18}
                onClick={handleCall}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-bold shadow-glowCoral border border-white/20 transition-colors"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#DCFCE7]" />
                </span>
                <Phone className="w-3.5 h-3.5" />
                <span>{t('callDesk')}</span>
              </MagneticButton>
            </div>

            {/* Mobile Expanding Origin-Aware FAB */}
            <div className="sm:hidden relative flex flex-col items-end gap-2">
              <AnimatePresence>
                {mobileMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.85, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.88, y: 8 }}
                    transition={{ duration: 0.16 }}
                    style={{ transformOrigin: 'bottom right' }}
                    className="flex flex-col items-end gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false)
                        setFaqOpen(true)
                      }}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#0A5C61] text-white text-xs font-bold shadow-popover"
                    >
                      <HelpCircle className="w-4 h-4 text-[#99F6E4]" />
                      <span>Quick FAQs</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCall}
                      className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#F97316] text-white text-xs font-bold shadow-glowCoral"
                    >
                      <Phone className="w-4 h-4" />
                      <span>Call for Inquiry</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => setMobileMenuOpen((o) => !o)}
                aria-label="Open help and call options"
                className="w-12 h-12 rounded-full bg-[#F97316] text-white shadow-glowCoral border-2 border-white flex items-center justify-center"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <MessageCircleQuestion className="w-5 h-5" />}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Searchable FAQs Drawer (Mobile Bottom Sheet / Desktop Slide-Over) */}
      <AnimatePresence>
        {faqOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-stretch justify-end no-print" role="dialog" aria-modal="true">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setFaqOpen(false)}
              className="absolute inset-0 bg-[#0F172A]/60 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ y: 48, opacity: 0.4 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 48, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative w-full sm:max-w-[440px] max-h-[88vh] sm:max-h-full sm:h-full rounded-t-3xl sm:rounded-none bg-white shadow-2xl flex flex-col overflow-hidden border-t sm:border-t-0 sm:border-l border-ink-200"
            >
              <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
                <div className="w-10 h-1 rounded-full bg-ink-300" />
              </div>
              <div className="px-5 py-4 bg-[#064E4B] text-white flex items-center justify-between gap-3 shrink-0">
                <div>
                  <h2 className="font-display text-base font-extrabold">Quick Pharmacy FAQs</h2>
                  <p className="text-[11px] text-teal-100/90">Stock inquiry &amp; UP FSDA help</p>
                </div>
                <button
                  type="button"
                  onClick={() => setFaqOpen(false)}
                  aria-label="Close FAQs drawer"
                  className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="px-4 py-3 border-b border-ink-200 bg-[#F5F8F8] shrink-0">
                <div className="relative">
                  <Search className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search PTR, licences, timings, stock…"
                    className="w-full pl-9 pr-3 py-2 rounded-full border border-ink-200 bg-white text-xs focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {filteredFaqs.map((item, idx) => {
                  const open = expandedIdx === idx
                  return (
                    <div key={item.q} className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setExpandedIdx(open ? -1 : idx)}
                        className="w-full px-3.5 py-3 flex items-center justify-between gap-3 text-left text-[13px] font-bold text-[#0F172A]"
                      >
                        <span>{item.q}</span>
                        {open ? <Minus className="w-4 h-4 text-[#0D9488] shrink-0" /> : <Plus className="w-4 h-4 text-ink-400 shrink-0" />}
                      </button>
                      <AnimatePresence initial={false}>
                        {open && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden border-t border-ink-100"
                          >
                            <div className="px-3.5 py-2.5 text-xs text-[#475569] leading-relaxed">
                              {item.a}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )
                })}
              </div>

              <div className="p-4 border-t border-ink-200 bg-[#F5F8F8] shrink-0">
                <button
                  type="button"
                  onClick={handleCall}
                  className="w-full py-2.5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call Desk for Stock Inquiry ({store.phone})</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
