import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'
import { TopCategoriesGrid, AlabasterShowcaseBand } from '../components/HomeShowcaseBands'
import { ConcentricAllInOnePlate } from '../components/DepartmentPlatter'
import { useLanguage } from '../context/LanguageContext'

export function CategoriesHub({ onSelectCategory, onSelectManufacturer, onNotify }) {
  const { getLabel } = useLanguage()
  const navigate = useNavigate()
  const [hubTab, setHubTab] = useState('All')

  const pickDishAndNavigate = (item) => {
    if (item.route) {
      navigate(item.route)
      return
    }
    const targetSection = item.section || 'catalog-section'
    onSelectCategory?.(item.cat || 'All')
    onNotify?.(`Opening ${item.label} section…`)
    navigate(`/#${targetSection}`, {
      state: {
        scrollToSection: targetSection,
        category: item.cat || 'All',
        ts: Date.now(),
      },
    })
  }

  const pickCategoryAndGo = (cat) => {
    onSelectCategory?.(cat || 'All')
    navigate('/#catalog-section', {
      state: {
        scrollToSection: 'catalog-section',
        category: cat || 'All',
        ts: Date.now(),
      },
    })
  }

  return (
    <main className="min-h-screen bg-white">
      <div className="bg-[#E6FAF7] border-b-2 border-[#0D9488] py-6">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <nav className="flex items-center gap-1.5 text-xs text-[#475569]">
            <Link to="/" className="hover:text-[#0A5C61] font-medium">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-bold text-[#064E4B]">All Categories</span>
          </nav>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            All Pharmacy Categories &amp; Concentric Rings
          </h1>
          <div className="pt-2 inline-flex flex-wrap p-1 rounded-full bg-white border border-[#E2E8F0] gap-1">
            {[
              { id: 'All', label: 'All (24)' },
              { id: 'Wellness', label: 'Wellness (6)' },
              { id: 'Chronic', label: 'Chronic Care (6)' },
              { id: 'Departments', label: 'Departments (12)' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setHubTab(t.id)}
                className={`relative px-3.5 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  hubTab === t.id ? 'text-white' : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {hubTab === t.id && (
                  <motion.span layoutId="cat-hub-pill" className="absolute inset-0 rounded-full bg-[#0D9488]" />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 1 SINGLE Giant Concentric Ceramic Platter FIRST */}
      <section className="relative isolate overflow-x-clip bg-gradient-to-b from-[#F8FAFC] via-[#E6FAF7]/50 to-white py-10 sm:py-14 border-b border-[#E2E8F0]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="text-center space-y-1.5 max-w-2xl mx-auto">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
              Wellness, Chronic Care &amp; All Departments
            </h2>
            <p className="text-xs sm:text-sm text-[#475569]">
              Click any dish on any ring (or any pill below) to jump directly to that section on the portal. Rings keep gliding continuously without stopping on hover.
            </p>
          </div>

          <ConcentricAllInOnePlate
            activeRing={hubTab}
            onPickDish={pickDishAndNavigate}
            getLabel={getLabel}
          />
        </div>
      </section>

      <TopCategoriesGrid onSelectCategory={pickCategoryAndGo} />

      <AlabasterShowcaseBand
        onSelectManufacturer={(m) => {
          onSelectManufacturer?.(m)
          navigate('/#catalog-section', {
            state: { scrollToSection: 'catalog-section', ts: Date.now() },
          })
        }}
      />
    </main>
  )
}
