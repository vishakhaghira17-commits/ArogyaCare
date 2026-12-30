import React from 'react'
import { CATEGORY_META } from '../data/medicines'

/**
 * Crisp category-colored commercial Indian pharmacy packaging SVG artwork.
 * Renders distinct silhouettes per dosage form: blister strip, carton box,
 * amber syrup bottle, capsule foil, metered inhaler, insulin pen, ointment tube.
 */
export function MedicinePackSvg({ medicine, className = '' }) {
  const cat = CATEGORY_META[medicine.category] || CATEGORY_META['Fever & Pain']
  const shortBrand = medicine.brand.split(' ').slice(0, 2).join(' ')
  const isRx = medicine.schedule !== 'OTC'

  return (
    <div
      className={`relative flex items-center justify-center rounded-xl overflow-hidden select-none ${className}`}
      style={{
        background: `linear-gradient(145deg, ${cat.packBg} 0%, #ffffff 100%)`,
      }}
    >
      {/* Subtle diagonal texture */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 h-full w-full opacity-[0.35]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id={`grid-${medicine.id}`} width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="0.8" fill={cat.color} fillOpacity="0.28" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${medicine.id})`} />
      </svg>

      {medicine.form === 'blister' && (
        <svg viewBox="0 0 180 120" className="relative z-10 w-[86%] max-w-[176px] drop-shadow-sm">
          {/* Foil blister backing */}
          <rect x="16" y="14" width="148" height="92" rx="10" fill="#e9eff5" stroke="#c2cedb" strokeWidth="1.5" />
          <rect x="16" y="14" width="148" height="26" rx="10" fill={cat.color} />
          <rect x="16" y="28" width="148" height="12" fill={cat.color} />
          {isRx && <rect x="150" y="14" width="4" height="92" fill="#e11d48" opacity="0.85" />}
          <text x="27" y="31" fill="#ffffff" fontSize="9.5" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
            {shortBrand.slice(0, 15)}
          </text>
          <text x="27" y="51" fill="#475569" fontSize="6.5" fontWeight="600" fontFamily="Inter, sans-serif">
            {medicine.strength} • {medicine.manufacturer.slice(0, 14).toUpperCase()}
          </text>
          {/* Tablet blisters 2x5 */}
          {[0, 1].map((row) =>
            [0, 1, 2, 3, 4].map((col) => (
              <g key={`${row}-${col}`} transform={`translate(${28 + col * 24}, ${61 + row * 22})`}>
                <rect x="0" y="0" width="18" height="14" rx="7" fill="#ffffff" stroke="#b9c8d6" strokeWidth="1" />
                <ellipse cx="9" cy="6.5" rx="6" ry="4" fill={row === 0 && col % 2 === 0 ? cat.packBg : '#f8fafc'} />
                <line x1="5" y1="6.5" x2="13" y2="6.5" stroke="#cbd5e1" strokeWidth="0.9" />
              </g>
            ))
          )}
        </svg>
      )}

      {medicine.form === 'capsule' && (
        <svg viewBox="0 0 180 120" className="relative z-10 w-[86%] max-w-[176px] drop-shadow-sm">
          <rect x="16" y="15" width="148" height="90" rx="10" fill="#eef2f6" stroke="#c2cedb" strokeWidth="1.5" />
          <rect x="16" y="15" width="148" height="24" rx="10" fill={cat.color} />
          <rect x="16" y="28" width="148" height="11" fill={cat.color} />
          {isRx && <rect x="150" y="15" width="4" height="90" fill="#e11d48" opacity="0.88" />}
          <text x="27" y="31" fill="#ffffff" fontSize="9.5" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
            {shortBrand.slice(0, 15)}
          </text>
          {/* Two-tone capsules */}
          {[0, 1].map((row) =>
            [0, 1, 2, 3].map((col) => (
              <g key={`${row}-${col}`} transform={`translate(${26 + col * 30}, ${50 + row * 25})`}>
                <rect x="0" y="0" width="24" height="16" rx="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
                <rect x="3" y="4" width="9" height="8" rx="4" fill={cat.color} />
                <rect x="10" y="4" width="11" height="8" rx="4" fill="#f8fafc" stroke="#d1dbe6" strokeWidth="0.6" />
              </g>
            ))
          )}
        </svg>
      )}

      {medicine.form === 'box' && (
        <svg viewBox="0 0 180 120" className="relative z-10 w-[86%] max-w-[176px] drop-shadow-sm">
          {/* 3D carton front */}
          <path d="M22 24 L42 12 H158 L138 24 Z" fill={cat.accent} opacity="0.92" />
          <path d="M138 24 L158 12 V94 L138 106 Z" fill="#cbd5e1" />
          <rect x="22" y="24" width="116" height="82" rx="3" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
          <rect x="22" y="24" width="116" height="24" fill={cat.color} />
          <rect x="22" y="92" width="116" height="14" fill={cat.packBg} />
          {isRx && <rect x="128" y="24" width="4" height="82" fill="#e11d48" />}
          <text x="30" y="40" fill="#ffffff" fontSize="9.2" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
            {shortBrand.slice(0, 14)}
          </text>
          <text x="30" y="61" fill="#0f172a" fontSize="10" fontWeight="800" fontFamily="Inter, sans-serif">
            {medicine.strength}
          </text>
          <text x="30" y="74" fill="#64748b" fontSize="6.4" fontWeight="600" fontFamily="Inter, sans-serif">
            {medicine.packSize}
          </text>
          <rect x="30" y="81" width="38" height="5" rx="2" fill={cat.color} opacity="0.3" />
          <text x="30" y="102" fill={cat.accent} fontSize="6.2" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            {medicine.manufacturer.slice(0, 16).toUpperCase()}
          </text>
        </svg>
      )}

      {medicine.form === 'syrup' && (
        <svg viewBox="0 0 180 120" className="relative z-10 w-[86%] max-w-[176px] drop-shadow-sm">
          {/* Carton beside bottle */}
          <rect x="36" y="18" width="52" height="88" rx="4" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2" />
          <rect x="36" y="18" width="52" height="22" rx="3" fill={cat.color} />
          <text x="42" y="32" fill="#fff" fontSize="6.5" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
            {shortBrand.slice(0, 9)}
          </text>
          <text x="42" y="54" fill="#0f172a" fontSize="7" fontWeight="700" fontFamily="Inter, sans-serif">
            SYRUP
          </text>
          <text x="42" y="66" fill="#64748b" fontSize="5.8" fontFamily="Inter, sans-serif">
            {medicine.strength}
          </text>
          <rect x="42" y="76" width="32" height="4" rx="2" fill={cat.color} opacity="0.35" />
          {/* Amber bottle */}
          <rect x="106" y="14" width="22" height="12" rx="3" fill="#1e293b" />
          <rect x="109" y="26" width="16" height="12" fill="#92400e" />
          <path d="M98 46 Q98 38 109 38 H125 Q136 38 136 46 V98 Q136 106 128 106 H106 Q98 106 98 98 Z" fill="#b45309" />
          <path d="M103 44 Q103 41 109 41 V100 Q103 100 103 95 Z" fill="#f59e0b" opacity="0.38" />
          <rect x="99" y="54" width="36" height="36" fill="#ffffff" />
          <rect x="99" y="54" width="36" height="9" fill={cat.color} />
          <line x1="104" y1="71" x2="128" y2="71" stroke="#cbd5e1" strokeWidth="2" />
          <line x1="104" y1="78" x2="122" y2="78" stroke="#cbd5e1" strokeWidth="2" />
        </svg>
      )}

      {medicine.form === 'inhaler' && (
        <svg viewBox="0 0 180 120" className="relative z-10 w-[86%] max-w-[176px] drop-shadow-sm">
          {/* Metallic canister */}
          <rect x="64" y="12" width="30" height="46" rx="5" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
          <rect x="70" y="16" width="7" height="38" rx="3" fill="#ffffff" opacity="0.65" />
          {/* L-shaped actuator */}
          <path
            d="M58 46 H100 V80 Q100 84 104 84 H134 V104 H66 Q58 104 58 96 Z"
            fill={cat.color}
            stroke={cat.accent}
            strokeWidth="1.2"
          />
          <rect x="128" y="81" width="12" height="26" rx="3" fill="#1e293b" />
          <rect x="66" y="62" width="26" height="16" rx="3" fill="#ffffff" opacity="0.92" />
          <text x="70" y="73" fill={cat.accent} fontSize="6.5" fontWeight="800" fontFamily="JetBrains Mono, monospace">
            200
          </text>
          <text x="66" y="96" fill="#ffffff" fontSize="6.8" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
            MDI • 120D
          </text>
        </svg>
      )}

      {medicine.form === 'pen' && (
        <svg viewBox="0 0 180 120" className="relative z-10 w-[86%] max-w-[176px] drop-shadow-sm">
          {/* Cold chain pill */}
          <rect x="114" y="14" width="50" height="18" rx="9" fill="#e0f2fe" stroke="#7dd3fc" strokeWidth="1" />
          <text x="123" y="26" fill="#0369a1" fontSize="6.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            2–8°C
          </text>
          {/* Disposable insulin pen horizontal */}
          <g transform="rotate(-14 90 64)">
            <rect x="18" y="52" width="142" height="22" rx="8" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.2" />
            <rect x="18" y="52" width="38" height="22" rx="6" fill={cat.color} />
            <rect x="56" y="55" width="44" height="16" fill="#e0f2fe" />
            <line x1="65" y1="55" x2="65" y2="71" stroke="#38bdf8" strokeWidth="1" />
            <line x1="76" y1="55" x2="76" y2="71" stroke="#38bdf8" strokeWidth="1" />
            <line x1="87" y1="55" x2="87" y2="71" stroke="#38bdf8" strokeWidth="1" />
            <rect x="102" y="57" width="30" height="12" rx="2" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="0.8" />
            <rect x="148" y="56" width="14" height="14" rx="4" fill="#1e293b" />
            <text x="106" y="65.5" fill="#0f172a" fontSize="6" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              100IU
            </text>
          </g>
        </svg>
      )}

      {medicine.form === 'tube' && (
        <svg viewBox="0 0 180 120" className="relative z-10 w-[86%] max-w-[176px] drop-shadow-sm">
          <g transform="rotate(-10 90 62)">
            {/* Crimped end */}
            <rect x="20" y="45" width="10" height="32" rx="1" fill={cat.accent} />
            {/* Tube body */}
            <path d="M30 45 L126 51 V71 L30 77 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2" />
            <path d="M30 45 L126 51 V59 L30 57 Z" fill={cat.color} />
            <text x="40" y="68" fill="#0f172a" fontSize="8" fontWeight="700" fontFamily="Plus Jakarta Sans, sans-serif">
              {shortBrand.slice(0, 13)}
            </text>
            {/* Shoulder & cap */}
            <path d="M126 51 L138 55 V67 L126 71 Z" fill="#e2e8f0" />
            <rect x="138" y="52" width="18" height="18" rx="3" fill={cat.accent} />
          </g>
        </svg>
      )}

      {medicine.form === 'vial' && (
        <svg viewBox="0 0 180 120" className="relative z-10 w-[86%] max-w-[176px] drop-shadow-sm">
          {/* Vial 1 (Main sterile injectable) */}
          <rect x="52" y="18" width="26" height="9" rx="3" fill={cat.accent} />
          <rect x="56" y="27" width="18" height="8" fill="#cbd5e1" />
          <rect x="44" y="35" width="42" height="71" rx="8" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.3" />
          <rect x="44" y="50" width="42" height="34" fill={cat.packBg} />
          <rect x="44" y="50" width="42" height="9" fill={cat.color} />
          <text x="49" y="69" fill="#0f172a" fontSize="7" fontWeight="800" fontFamily="JetBrains Mono, monospace">
            IV / IM
          </text>
          <text x="49" y="79" fill="#475569" fontSize="5.8" fontWeight="600" fontFamily="Inter, sans-serif">
            {medicine.strength.slice(0, 10)}
          </text>
          {/* Secondary diluent ampoule */}
          <path d="M110 22 L118 22 L120 42 L127 52 V100 Q127 106 121 106 H107 Q101 106 101 100 V52 L108 42 Z" fill="#e0f2fe" stroke="#64748b" strokeWidth="1.1" />
          <rect x="103" y="72" width="22" height="30" rx="3" fill="#7dd3fc" opacity="0.45" />
          <rect x="108" y="36" width="12" height="2" fill={cat.color} />
          <text x="106" y="92" fill="#0f172a" fontSize="5.2" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            WFI
          </text>
        </svg>
      )}

      {/* Subtle corner Rx / OTC indicator */}
      <span
        className={`absolute top-2 left-2 z-20 px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wide font-mono border ${
          isRx
            ? 'bg-rose-50 text-rose-700 border-rose-200'
            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
        }`}
      >
        {medicine.schedule}
      </span>
    </div>
  )
}
