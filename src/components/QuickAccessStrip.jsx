import React from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  CheckCircle2,
  Layers,
  Building2,
  MapPin,
  Award,
  QrCode,
} from 'lucide-react'

export function QuickAccessStrip({
  setMode,
  onOpenQrQuick,
  onFilterInStock,
}) {
  const navigate = useNavigate()

  const actions = [
    {
      title: 'Check Stock Now',
      sub: 'Live counter count',
      icon: CheckCircle2,
      bg: '#DCFCE7',
      fg: '#15803D',
      onClick: () => {
        onFilterInStock?.()
        document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' })
      },
    },
    {
      title: 'Generic Salt Match',
      sub: 'Compare alternatives',
      icon: Layers,
      bg: '#E6F4F3',
      fg: '#0B6E69',
      onClick: () => {
        setMode('hospital')
        document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' })
      },
    },
    {
      title: 'Hospital PTR/PTC',
      sub: 'Margin transparency',
      icon: Building2,
      bg: '#DBEAFE',
      fg: '#1D4ED8',
      onClick: () => {
        setMode('hospital')
        document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' })
      },
    },
    {
      title: 'Store Location Map',
      sub: 'Hazratganj, Lucknow',
      icon: MapPin,
      bg: '#FEF3C7',
      fg: '#B45309',
      onClick: () => navigate('/location'),
    },
    {
      title: 'Pharmacist On Duty',
      sub: 'UPPC verified desk',
      icon: Award,
      bg: '#F3E8FF',
      fg: '#6D28D9',
      onClick: () =>
        document.getElementById('compliance-bento')?.scrollIntoView({ behavior: 'smooth' }),
    },
    {
      title: 'Counter QR Info',
      sub: 'View & print standee',
      icon: QrCode,
      bg: '#FEE2E2',
      fg: '#B91C1C',
      onClick: onOpenQrQuick,
    },
  ]

  return (
    <section className="bg-white border-b border-ink-200/80 py-4" aria-label="Quick actions">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
          {actions.map((item, idx) => {
            const Icon = item.icon
            return (
              <motion.button
                key={item.title}
                type="button"
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.15 }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={item.onClick}
                className="group rounded-2xl border border-ink-200/80 hover:border-[#0B6E69]/40 p-3 text-left flex items-center gap-2.5 transition-all bg-[#F5F8F8]/70 hover:bg-white shadow-sm hover:shadow-card"
              >
                <span
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
                  style={{ backgroundColor: item.bg, color: item.fg }}
                >
                  <Icon className="w-5 h-5" />
                </span>
                <div className="min-w-0 leading-tight">
                  <div className="text-[12px] font-bold text-[#0F172A] truncate">
                    {item.title}
                  </div>
                  <div className="text-[10.5px] text-[#475569] truncate mt-0.5">
                    {item.sub}
                  </div>
                </div>
              </motion.button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
