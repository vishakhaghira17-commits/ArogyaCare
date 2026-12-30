import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { HelpCircle, Plus, Minus, Phone, ShieldCheck } from 'lucide-react'
import { MagneticButton } from './MotionPrimitives'

const FAQ_CATEGORIES = ['All', 'Compliance & Licences', 'Stock & Pricing', 'Counter List & Visits']

const FAQ_ITEMS = [
  {
    id: 'faq-1',
    category: 'Compliance & Licences',
    q: 'Why is there no online buying, billing, or prescription uploading on ArogyaCare Pharmacy?',
    a: 'Under UP FSDA Circular FSDA/OC/2026-27/3208 (effective Nov 1, 2026), this portal serves purely as a public digital compliance & stock transparency display. All medicines—especially Schedule H/H1 prescriptions—are verified and dispensed strictly in person at our Hazratganj counter.',
  },
  {
    id: 'faq-2',
    category: 'Compliance & Licences',
    q: 'How can Drug Inspectors or patients verify the Form 20/21 licences and pharmacist?',
    a: 'Both Form 20 (Retail) and Form 21 (Schedule C/C1/X) licence numbers, expiry dates, and the duty registered pharmacist photo with UPPC Registration ID are displayed above the fold in the Compliance Bento Grid and printed on the counter QR standee.',
  },
  {
    id: 'faq-3',
    category: 'Stock & Pricing',
    q: 'What do Wholesale Purchase Price (PTR), Consumer/In-Patient Price (PTC), and MRP mean?',
    a: 'MRP is the statutory Maximum Retail Price printed on the pack. Switch to Hospital Pharmacy Mode (blue toggle) to inspect Wholesale Purchase Price (PTR) alongside our Consumer/In-Patient Price (PTC) and the exact "% below MRP" counter-price comparison.',
  },
  {
    id: 'faq-4',
    category: 'Stock & Pricing',
    q: 'How often is medicine availability updated on this site?',
    a: 'Our pharmacy desk uploads a fresh ERP CSV/Excel export weekly (Marg ERP 9+, RetailGraph, Busy, or Tally). The live badge displays the exact date and time of the latest upload, turning green when updated within 7 days and red if overdue.',
  },
  {
    id: 'faq-5',
    category: 'Stock & Pricing',
    q: 'How do Same-Salt Alternatives work?',
    a: 'When you open any medicine card (such as Atorva 10 or Augmentin 625 Duo), the drawer automatically lists other stocked brands sharing the identical active generic salt composition and strength. Always confirm substitutions with your doctor or our duty B.Pharm pharmacist.',
  },
  {
    id: 'faq-6',
    category: 'Counter List & Visits',
    q: 'How do I use the Counter Reference List (Liquid Heart)?',
    a: 'Tap the heart button "Save to List" on any medicine to save it locally in your phone. Open the Counter List drawer to review estimated MRP/PTC totals, copy the checklist for WhatsApp, or print a slip to show directly at Billing Desk 1 or 2.',
  },
  {
    id: 'faq-7',
    category: 'Counter List & Visits',
    q: 'Do you maintain cold-chain storage for insulin pens and vaccines?',
    a: 'Yes. Temperature-sensitive lines such as Lantus SoloStar pens are stored inside our monitored 2°C–8°C pharmacy refrigerator with daily temperature logs right behind the Hazratganj dispensing counter.',
  },
]

export function FaqSection({ store }) {
  const [activeCat, setActiveCat] = useState('All')
  const [openId, setOpenId] = useState('faq-1')

  const filtered =
    activeCat === 'All' ? FAQ_ITEMS : FAQ_ITEMS.filter((f) => f.category === activeCat)

  return (
    <section
      id="faqs"
      className="relative bg-white bg-hex-subtle border-t border-[#E5E7EB] py-10 sm:py-14 scroll-mt-[120px]"
      aria-label="Frequently Asked Questions"
    >
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 0.38 }}
          className="text-center space-y-2 max-w-2xl mx-auto"
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5F3FF] border border-[#DDD6FE] text-[#6D28D9] text-[11px] font-bold uppercase tracking-wider">
            <HelpCircle className="w-3.5 h-3.5" />
            Helpful Answers
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-xs sm:text-sm text-[#475569]">
            Everything about UP FSDA compliance, weekly stock sync, generic salt alternatives &amp; walk-in billing.
          </p>
        </motion.div>

        {/* Tab Pill Glide Category Filter */}
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-[#F5F8F8] border border-[#E5E7EB] overflow-x-auto no-scrollbar max-w-full">
            {FAQ_CATEGORIES.map((cat) => {
              const active = activeCat === cat
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setActiveCat(cat)
                    const first = cat === 'All' ? FAQ_ITEMS[0] : FAQ_ITEMS.find((f) => f.category === cat)
                    if (first) setOpenId(first.id)
                  }}
                  className={`relative px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                    active ? 'text-white' : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="faq-category-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#0A5C61] to-[#0D9488]"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Accordion List */}
        <div className="space-y-2.5">
          {filtered.map((item, idx) => {
            const isOpen = openId === item.id
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.15 }}
                transition={{ duration: 0.3, delay: idx * 0.03 }}
                className={`rounded-2xl border bg-white transition-all overflow-hidden ${
                  isOpen
                    ? 'border-[#0D9488]/60 shadow-card'
                    : 'border-[#E5E7EB] hover:border-[#0A5C61]/40 shadow-sm'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="w-full px-4 sm:px-5 py-4 flex items-center justify-between gap-4 text-left"
                >
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] text-[10px] font-bold shrink-0">
                      {item.category.split(' ')[0]}
                    </span>
                    <span className="font-display text-[13.5px] sm:text-[15px] font-bold text-[#0F172A] leading-snug">
                      {item.q}
                    </span>
                  </div>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      isOpen
                        ? 'bg-[#0A5C61] text-white'
                        : 'bg-[#F5F8F8] text-[#475569]'
                    }`}
                  >
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 sm:px-5 pb-4 pt-0 text-[13px] text-[#475569] leading-relaxed border-t border-ink-100/80 pt-3">
                        {item.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </div>

        {/* Bottom Help Callout with Magnetic CTA */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 0.36 }}
          className="rounded-2xl bg-gradient-to-r from-[#0A5C61] via-[#0277BD] to-[#1E40AF] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-card"
        >
          <div className="flex items-start gap-3">
            <span className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#99F6E4]" />
            </span>
            <div>
              <h3 className="font-display text-sm sm:text-base font-extrabold">
                Still have a question about stock or generic salt?
              </h3>
              <p className="text-xs text-sky-100/90 mt-0.5">
                Speak directly with our registered pharmacist ({store.pharmacist.name}) during counter hours.
              </p>
            </div>
          </div>
          <MagneticButton
            onClick={() => (window.location.href = `tel:${store.phone.replace(/\s+/g, '')}`)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-white text-[#0A5C61] text-xs sm:text-sm font-extrabold hover:bg-[#CCFBF1] transition-colors shrink-0 shadow-sm"
          >
            <Phone className="w-4 h-4" />
            <span className="tnum">Call {store.phone}</span>
          </MagneticButton>
        </motion.div>
      </div>
    </section>
  )
}
