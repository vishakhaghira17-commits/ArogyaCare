import React from 'react'

const TINT_CYCLES = [
  'from-[#FFEDD5] to-[#FFF7ED]',
  'from-[#E0F2FE] to-[#F0F9FF]',
  'from-[#EDE9FE] to-[#F5F3FF]',
  'from-[#CCFBF1] to-[#F0FDFA]',
]

export function CatalogSkeletonGrid({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl bg-white border border-[#E5E7EB] shadow-card p-3 space-y-3 overflow-hidden"
        >
          {/* Pastel pack box shimmer matching site vibe */}
          <div
            className={`relative h-[130px] rounded-xl bg-gradient-to-br ${TINT_CYCLES[idx % TINT_CYCLES.length]} p-2.5 flex flex-col justify-between overflow-hidden`}
          >
            <div className="flex justify-between">
              <div className="h-4 w-12 rounded bg-white/80 skeleton-shimmer" />
              <div className="h-4 w-16 rounded-full bg-white/85 skeleton-shimmer" />
            </div>
            <div className="h-14 w-3/4 mx-auto rounded-lg bg-white/65 skeleton-shimmer" />
            <div className="h-3.5 w-20 ml-auto rounded bg-white/80 skeleton-shimmer" />
          </div>

          <div className="space-y-2 px-0.5">
            <div className="flex justify-between">
              <div className="h-3 w-20 rounded skeleton-shimmer" />
              <div className="h-3.5 w-14 rounded skeleton-shimmer" />
            </div>
            <div className="h-4 w-4/5 rounded skeleton-shimmer" />
            <div className="h-3 w-3/5 rounded skeleton-shimmer" />
            <div className="h-9 w-full rounded-lg skeleton-shimmer" />
          </div>

          <div className="pt-2 border-t border-ink-100 flex items-center justify-between px-0.5">
            <div className="h-6 w-20 rounded skeleton-shimmer" />
            <div className="h-4 w-16 rounded-full skeleton-shimmer" />
          </div>

          <div className="grid grid-cols-2 gap-2 px-0.5 pb-0.5">
            <div className="h-8 rounded-lg skeleton-shimmer" />
            <div className="h-8 rounded-lg skeleton-shimmer" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function CatalogSkeletonTable({ rows = 7 }) {
  return (
    <div className="rounded-2xl bg-white border border-[#E5E7EB] shadow-card overflow-hidden">
      <div className="h-11 bg-[#F5F8F8] border-b border-[#E5E7EB] px-4 flex items-center gap-4">
        <div className="h-3 w-24 rounded skeleton-shimmer" />
        <div className="h-3 w-40 rounded skeleton-shimmer" />
        <div className="h-3 w-28 rounded skeleton-shimmer hidden md:block" />
        <div className="h-3 w-20 rounded skeleton-shimmer ml-auto" />
      </div>
      <div className="divide-y divide-ink-100">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="px-4 py-3.5 flex items-center gap-4">
            <div
              className={`w-10 h-10 rounded-lg bg-gradient-to-br ${TINT_CYCLES[i % TINT_CYCLES.length]} skeleton-shimmer shrink-0`}
            />
            <div className="flex-1 space-y-1.5">
              <div className="h-3.5 w-44 rounded skeleton-shimmer" />
              <div className="h-2.5 w-60 rounded skeleton-shimmer" />
            </div>
            <div className="h-5 w-16 rounded-full skeleton-shimmer hidden sm:block" />
            <div className="h-5 w-20 rounded skeleton-shimmer" />
            <div className="h-8 w-24 rounded-lg skeleton-shimmer hidden md:block" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function EditorialSkeletonGrid({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="rounded-2xl bg-white border border-[#E5E7EB] overflow-hidden shadow-sm">
          <div
            className={`h-32 bg-gradient-to-br ${TINT_CYCLES[idx % TINT_CYCLES.length]} skeleton-shimmer`}
          />
          <div className="p-4 space-y-2.5">
            <div className="h-4 w-5/6 rounded skeleton-shimmer" />
            <div className="h-3 w-full rounded skeleton-shimmer" />
            <div className="h-3 w-2/3 rounded skeleton-shimmer" />
            <div className="pt-2 border-t border-ink-100 flex justify-between">
              <div className="h-3 w-16 rounded skeleton-shimmer" />
              <div className="h-3 w-20 rounded skeleton-shimmer" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
