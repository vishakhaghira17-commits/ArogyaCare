import React from 'react'
import { MANUFACTURERS } from '../data/medicines'

export function ManufacturerMarquee({ selectedManufacturer, onSelectManufacturer }) {
  const doubled = [...MANUFACTURERS, ...MANUFACTURERS]

  return (
    <section
      className="my-3 py-4 bg-white border-y border-ink-200/80 overflow-hidden"
      aria-label="Stocked Indian pharmaceutical manufacturers"
    >
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 mb-2.5 flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-500">
          Authorised Stock from Leading Indian Pharma Houses
        </span>
        {selectedManufacturer !== 'All' && (
          <button
            type="button"
            onClick={() => onSelectManufacturer('All')}
            className="text-[11px] font-semibold text-brand-700 hover:underline"
          >
            Clear manufacturer: {selectedManufacturer} ×
          </button>
        )}
      </div>

      <div className="marquee-track relative overflow-hidden">
        {/* Edge fade masks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-white to-transparent z-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-white to-transparent z-10"
        />

        <div className="marquee-inner flex w-max animate-marquee-left items-center gap-3 pr-3">
          {doubled.map((brand, i) => {
            const active = selectedManufacturer === brand
            return (
              <button
                key={`${brand}-${i}`}
                type="button"
                onClick={() => {
                  onSelectManufacturer(active ? 'All' : brand)
                  document
                    .getElementById('catalog-section')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}
                className={`px-4 py-2 rounded-xl border text-[12.5px] font-display font-bold tracking-tight whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-brand-600 border-brand-600 text-white'
                    : 'bg-ink-50/70 border-ink-200/80 text-ink-700 hover:border-brand-300 hover:text-brand-800 hover:bg-brand-50/50'
                }`}
              >
                {brand}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
