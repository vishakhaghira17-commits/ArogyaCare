import React, { useRef } from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion'

/**
 * Clearly visible WhatsApp-style seamless tiled medical doodle wallpaper (220x220 SVG tile)
 * Features: capsule, tablet blister, syrup bottle, mortar & pestle, stethoscope, thermometer,
 * ECG heartbeat, medical cross, leaf, band-aid, shield-check, droplet, first-aid kit, DNA helix.
 * Locked cleanly behind section content with gentle scroll-linked vertical parallax.
 */
function buildDoodleDataUri(strokeColor, strokeOpacity) {
  const encodedColor = encodeURIComponent(strokeColor)
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220' fill='none' stroke='${encodedColor}' stroke-width='1.45' stroke-linecap='round' stroke-linejoin='round' stroke-opacity='${strokeOpacity}'>
    <g transform='translate(14 16) rotate(-28)'><rect x='0' y='0' width='26' height='12' rx='6'/><line x1='13' y1='0' x2='13' y2='12'/></g>
    <g transform='translate(68 12)'><rect x='0' y='0' width='24' height='18' rx='4'/><circle cx='7' cy='6' r='2'/><circle cx='17' cy='6' r='2'/><circle cx='7' cy='12' r='2'/><circle cx='17' cy='12' r='2'/></g>
    <g transform='translate(128 10) rotate(12)'><rect x='3' y='6' width='14' height='20' rx='3'/><path d='M6 6V2h8v4M3 13h14'/></g>
    <g transform='translate(178 18)'><path d='M8 0v16M0 8h16'/></g>
    <g transform='translate(18 68) rotate(-10)'><path d='M2 6h22c0 9-5 14-11 14S2 15 2 6z'/><line x1='16' y1='6' x2='22' y2='0'/><line x1='6' y1='20' x2='20' y2='20'/></g>
    <g transform='translate(80 62)'><path d='M0 10h6l3-8 4 16 3-8h6'/></g>
    <g transform='translate(132 64) rotate(16)'><path d='M4 2h6v14a4 4 0 1 1-6 0V2z'/><line x1='5' y1='9' x2='9' y2='9'/></g>
    <g transform='translate(182 68)'><path d='M8 0C3 7 0 11 0 15a8 8 0 0 0 16 0c0-4-3-8-8-15z'/></g>
    <g transform='translate(16 122) rotate(18)'><path d='M3 3a6 6 0 0 0 12 0v6a6 6 0 0 1-12 0'/><path d='M9 15v5a4 4 0 0 0 8 0v-3'/><circle cx='17' cy='14' r='2.5'/></g>
    <g transform='translate(74 116) rotate(-14)'><rect x='0' y='5' width='26' height='10' rx='5'/><circle cx='10' cy='10' r='0.9'/><circle cx='16' cy='10' r='0.9'/></g>
    <g transform='translate(128 118)'><path d='M10 1L2 5v6c0 5 3.4 9.5 8 11 4.6-1.5 8-6 8-11V5l-8-4z'/><path d='M7 11l2 2 4-4'/></g>
    <g transform='translate(178 122) rotate(-20)'><path d='M0 10c6-9 16-9 22 0-6 7-16 7-22 0z'/><line x1='11' y1='10' x2='11' y2='18'/></g>
    <g transform='translate(20 176)'><rect x='0' y='5' width='24' height='16' rx='3'/><path d='M8 5V2h8v3M12 9v8M8 13h8'/></g>
    <g transform='translate(84 170) rotate(24)'><path d='M0 0c8 4 8 16 0 20M12 0c-8 4-8 16 0 20M2 5h8M2 15h8'/></g>
    <g transform='translate(142 178) rotate(-12)'><circle cx='10' cy='10' r='9'/><line x1='3' y1='10' x2='17' y2='10'/></g>
    <g transform='translate(190 180)'><path d='M0 8h5l2-5 3 10 2-5h5'/></g>
  </svg>`
  return `url("data:image/svg+xml,${svg.replace(/\s+/g, ' ').replace(/"/g, "'")}")`
}

export function DoodleWallpaper({
  color = '#0D9488',
  opacity = 0.14,
  parallax = 20,
  className = '',
}) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })
  const y = useTransform(scrollYProgress, [0, 1], [-parallax, parallax])
  const bgImage = buildDoodleDataUri(color, opacity)

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 -z-10 overflow-hidden ${className}`}
    >
      <motion.div
        style={{
          y: reduce ? 0 : y,
          backgroundImage: bgImage,
          backgroundRepeat: 'repeat',
          backgroundSize: '220px 220px',
        }}
        className="absolute -inset-y-12 inset-x-0"
      />
    </div>
  )
}
