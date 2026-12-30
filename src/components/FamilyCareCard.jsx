import React from 'react'
import { motion } from 'framer-motion'
import { Heart, ShieldCheck, Sparkles, Phone, ArrowRight, CheckCircle2, ClipboardCheck, FileText, Receipt } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'

export function FamilyCareCard({ store, onBrowseMomBaby }) {
  const { t } = useLanguage()

  return (
    <div className="mt-6 space-y-4">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 'some' }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-3xl border border-white/80 shadow-cardHover bg-gradient-to-br from-[#FFF8F0] via-[#FFF1EB] to-[#ECFDF8] p-6 sm:p-7"
      >
        {/* Warm radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -left-16 w-64 h-64 rounded-full bg-[#F97316]/15 blur-3xl"
        />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Original Animated Flat-Editorial Mother & Child Inline SVG */}
          <div className="md:col-span-4 flex justify-center">
            <div className="relative w-48 h-48 sm:w-52 sm:h-52 flex items-center justify-center">
              {/* Pulsing warm halo ring */}
              <motion.div
                aria-hidden="true"
                animate={{ scale: [1, 1.07, 1], opacity: [0.45, 0.72, 0.45] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute inset-2 rounded-full border-2 border-[#FDBA74] bg-white/55"
              />

              {/* Floating micro-elements */}
              <motion.span
                aria-hidden="true"
                animate={{ y: [0, -7, 0], x: [0, 3, 0] }}
                transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute top-3 left-3 w-7 h-7 rounded-full bg-[#FDF2F8] text-[#DB2777] shadow-sm flex items-center justify-center"
              >
                <Heart className="w-3.5 h-3.5 fill-[#DB2777]" />
              </motion.span>
              <motion.span
                aria-hidden="true"
                animate={{ y: [0, 6, 0], x: [0, -3, 0] }}
                transition={{ duration: 4.1, delay: 0.4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute top-5 right-2 w-7 h-7 rounded-full bg-[#DCF7F1] text-[#0D9488] shadow-sm flex items-center justify-center"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
              </motion.span>
              <motion.span
                aria-hidden="true"
                animate={{ y: [0, -5, 0], rotate: [0, 18, 0] }}
                transition={{ duration: 3.2, delay: 0.8, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute bottom-5 right-4 w-6 h-6 rounded-full bg-[#FEF3C7] text-[#D97706] shadow-sm flex items-center justify-center"
              >
                <Sparkles className="w-3 h-3" />
              </motion.span>

              {/* Cradling sway mother & child illustration */}
              <motion.svg
                viewBox="0 0 180 180"
                className="relative z-10 w-40 h-40 drop-shadow-sm"
                animate={{ rotate: [-1.6, 1.6, -1.6], y: [0, -4, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                {/* Mother shawl/body */}
                <path d="M40 162 C40 112 62 92 92 92 C122 92 142 112 142 162 Z" fill="#0D9488" />
                <path d="M52 162 C52 122 72 106 98 106 C122 106 132 124 134 162 Z" fill="#F97316" opacity="0.88" />
                {/* Mother hair & face */}
                <circle cx="82" cy="64" r="24" fill="#1E293B" />
                <circle cx="86" cy="66" r="18" fill="#F6C6A5" />
                <path d="M74 56 Q88 46 102 60 Q98 48 82 48 Z" fill="#1E293B" />
                <circle cx="92" cy="65" r="2" fill="#0F172A" />
                <path d="M88 73 Q92 77 96 73" stroke="#9A3412" strokeWidth="1.8" fill="none" strokeLinecap="round" />
                {/* Bindi */}
                <circle cx="90" cy="59" r="1.4" fill="#DB2777" />
                {/* Smiling child cradled safely */}
                <circle cx="114" cy="108" r="15" fill="#F8D2B8" />
                <path d="M101 103 Q112 91 126 101" fill="#1E293B" />
                <circle cx="110" cy="107" r="1.7" fill="#0F172A" />
                <circle cx="118" cy="107" r="1.7" fill="#0F172A" />
                <path d="M111 114 Q114 117 117 114" stroke="#9A3412" strokeWidth="1.6" fill="none" strokeLinecap="round" />
                {/* Mother cradling arm */}
                <path d="M56 128 Q84 146 126 122" stroke="#F6C6A5" strokeWidth="14" strokeLinecap="round" fill="none" />
                <circle cx="128" cy="121" r="7" fill="#F6C6A5" />
              </motion.svg>
            </div>
          </div>

          {/* Copy & Actions */}
          <div className="md:col-span-8 space-y-3.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DCF7F1] border border-[#99F6E4] text-[#066A63] text-[10.5px] font-bold uppercase tracking-wider verified-sweep">
              <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] animate-pulse" />
              {t('familyBadge')}
            </span>

            <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F172A] leading-tight">
              {t('familyHeading')}
            </h3>

            <p className="text-xs sm:text-[13.5px] text-[#475569] leading-relaxed">
              {t('familyBody')}
            </p>

            <div className="flex flex-wrap gap-2">
              {[t('familyChip1'), t('familyChip2'), t('familyChip3')].map((chip) => (
                <span
                  key={chip}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#E2E8F0] text-[11px] font-semibold text-[#0F172A] shadow-sm"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" />
                  {chip}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={onBrowseMomBaby}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#066A63] text-white text-xs font-bold shadow-sm transition-colors"
              >
                <span>{t('familyCta1')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </motion.button>
              <motion.a
                whileTap={{ scale: 0.96 }}
                href={`tel:${store.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border-2 border-[#F97316] bg-white hover:bg-[#FFF7ED] text-[#EA580C] text-xs font-bold transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{t('familyCta2')}</span>
              </motion.a>
            </div>

            <p className="text-[10.5px] text-[#64748B] italic">{t('familyFootnote')}</p>
          </div>
        </div>
      </motion.div>

      {/* Compact Counter Verification 3-Step Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { icon: ClipboardCheck, title: t('step1Title'), sub: t('step1Sub'), bg: '#E6FAF7', fg: '#066A63' },
          { icon: FileText, title: t('step2Title'), sub: t('step2Sub'), bg: '#EFF6FF', fg: '#1D4ED8' },
          { icon: Receipt, title: t('step3Title'), sub: t('step3Sub'), bg: '#FFF7ED', fg: '#C2410C' },
        ].map((s) => {
          const Icon = s.icon
          return (
            <div key={s.title} className="rounded-2xl bg-white border border-[#E2E8F0] p-3.5 flex items-start gap-3 shadow-sm">
              <span className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: s.bg, color: s.fg }}>
                <Icon className="w-4.5 h-4.5" style={{ width: 18, height: 18 }} />
              </span>
              <div className="min-w-0 leading-tight">
                <div className="text-xs font-bold text-[#0F172A]">{s.title}</div>
                <div className="text-[11px] text-[#475569] mt-0.5">{s.sub}</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
