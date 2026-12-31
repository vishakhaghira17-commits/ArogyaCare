import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  MapPin,
  Navigation,
  Phone,
  Clock,
  ShieldCheck,
  ExternalLink,
  Landmark,
  Copy,
  Check,
  Building2,
  Award,
  Accessibility,
  CheckCircle2,
} from 'lucide-react'
import { LUCKNOW_LOCATIONS } from '../data/storeProfile'
import { MagneticButton, ScrollReveal } from '../components/MotionPrimitives'
import { haversineKm, getGoogleDirectionsUrl } from '../utils/geo'

export function Location({ store, userLocation, selectedLocation, setSelectedLocation }) {
  const [mapProvider, setMapProvider] = useState('osm')
  const [copiedAddr, setCopiedAddr] = useState(false)

  const { lat, lng } = store.coordinates
  const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 0.008}%2C${lat - 0.005}%2C${lng + 0.008}%2C${lat + 0.005}&layer=mapnik&marker=${lat}%2C${lng}`
  const googleEmbedUrl = `https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`
  const computedDistanceKm =
    userLocation && Number.isFinite(userLocation.lat) && Number.isFinite(userLocation.lon)
      ? haversineKm(userLocation.lat, userLocation.lon, lat, lng)
      : selectedLocation.distanceKm
  const directionsUrl = getGoogleDirectionsUrl(userLocation)

  const fullAddress = `${store.addressLine1}, ${store.addressLine2}, ${store.city}, ${store.state} - ${store.pincode}`

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(`${store.name}, ${fullAddress}`)
    } catch {
      // ignore
    }
    setCopiedAddr(true)
    setTimeout(() => setCopiedAddr(false), 2000)
  }

  return (
  <main className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <nav className="flex items-center gap-1.5 text-xs text-slate-500" aria-label="Breadcrumb">
        <Link to="/" className="font-medium text-[#0F5C59] hover:text-[#0D9488]">Home</Link>
        <span aria-hidden="true">›</span>
        <span className="font-semibold text-slate-700">Licence &amp; Visit</span>
      </nav>
      {/* Page Header Band */}
      <div className="rounded-2xl bg-gradient-to-r from-[#074F4B] via-[#0B6E69] to-[#0E7F79] text-white p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-card">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-[#DCFCE7]/20 border border-[#86EFAC]/40 text-[#DCFCE7] text-[11px] font-bold">
            <span className="w-2 h-2 rounded-full bg-[#4ADE80] animate-pulse" />
            Open Now • {computedDistanceKm} km from {selectedLocation.area} ({selectedLocation.pincode})
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
            Visit {store.name}, {store.branch}
          </h1>
          <p className="text-[13.5px] text-teal-100 leading-relaxed">
            {fullAddress} — {store.landmark}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-[#074F4B] text-sm font-bold hover:bg-[#E6F4F3] transition-colors shadow-sm"
          >
            <Navigation className="w-4 h-4" />
            <span>Get Directions</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-60" />
          </a>
          <a
            href={`tel:${store.phone.replace(/\s+/g, '')}`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/12 hover:bg-white/20 border border-white/25 text-white text-sm font-semibold transition-colors"
          >
            <Phone className="w-4 h-4" />
            <span className="tnum">{store.phone}</span>
          </a>
        </div>
      </div>

      {/* Main Split: Interactive Map + Storefront Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Embedded Interactive Map (Span 8) */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          <div className="flex flex-col rounded-2xl bg-white border border-ink-200 shadow-card overflow-hidden">
            <div className="px-4 py-3 border-b border-ink-200 flex flex-wrap items-center justify-between gap-3 bg-[#F5F8F8]">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#0B6E69]" />
                <span className="text-xs font-bold text-[#0F172A]">
                  Licensed Premises Pin: {lat.toFixed(4)}° N, {lng.toFixed(4)}° E
                </span>
              </div>

              <div className="inline-flex p-0.5 rounded-lg bg-white border border-ink-200 text-[11px] font-semibold">
                {[
                  { id: 'osm', label: 'OpenStreetMap' },
                  { id: 'google', label: 'Google Maps' },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setMapProvider(p.id)}
                    className={`relative px-3 py-1 rounded-md transition-colors ${
                      mapProvider === p.id ? 'text-white' : 'text-ink-600 hover:text-ink-900'
                    }`}
                  >
                    {mapProvider === p.id && (
                      <motion.span
                        layoutId="map-provider-pill"
                        transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                        className="absolute inset-0 rounded-md bg-[#0B6E69]"
                      />
                    )}
                    <span className="relative z-10">{p.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="relative w-full h-[320px] sm:h-[450px] bg-ink-100 overflow-hidden">
              <iframe
                key={mapProvider}
                title={
                  mapProvider === 'osm'
                    ? 'ArogyaCare Pharmacy OpenStreetMap Location'
                    : 'ArogyaCare Pharmacy Google Maps Location'
                }
                src={mapProvider === 'osm' ? osmUrl : googleEmbedUrl}
                className="absolute inset-0 block w-full h-full border-0"
                style={{ width: '100%', height: '100%', border: 0 }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="absolute bottom-3 left-3 right-3 sm:right-auto rounded-xl bg-white/95 backdrop-blur-md border border-ink-200 shadow-popover px-3.5 py-2.5 flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#E6F4F3] text-[#0B6E69] flex items-center justify-center shrink-0">
                  <Navigation className="w-4 h-4" />
                </div>
                <div className="text-xs leading-tight">
                  <div className="font-bold text-[#0F172A]">
                    {computedDistanceKm} km from {selectedLocation.area}
                  </div>
                  <div className="text-[#475569] mt-0.5">
                    Estimated travel: <span className="font-semibold text-[#0B6E69]">{selectedLocation.eta}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3.5 border-t border-ink-200 bg-[#F5F8F8]">
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-ink-500 mb-2">
                Check distance from another Lucknow locality
              </div>
              <div className="flex flex-wrap gap-1.5">
                {LUCKNOW_LOCATIONS.map((loc) => {
                  const active = loc.id === selectedLocation.id
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => setSelectedLocation(loc)}
                      className={`px-2.5 py-1 rounded-lg text-[11.5px] font-medium border transition-colors ${
                        active
                          ? 'bg-[#074F4B] border-[#074F4B] text-white'
                          : 'bg-white border-ink-200 text-ink-700 hover:border-[#0B6E69]/50'
                      }`}
                    >
                      {loc.area} <span className="opacity-70 font-mono text-[10px]">({loc.distanceKm}km)</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Storefront Accessibility & Parking Card */}
          <ScrollReveal>
            <div className="rounded-2xl bg-[#E6F4F3] border border-[#9DD4D0] p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#074F4B]">
                  <Accessibility className="w-4 h-4" />
                  <span>Parking &amp; Accessibility</span>
                </div>
                <h3 className="font-display text-base font-extrabold text-[#0F172A]">
                  Easy Street-Level Hospital Access
                </h3>
                <ul className="space-y-1.5 text-xs text-[#0F172A]">
                  {(store.accessibility || []).map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl overflow-hidden border border-[#9DD4D0] shadow-sm bg-white">
                <img
                  src={store.storePhotoUrl}
                  alt="ArogyaCare Pharmacy Hazratganj Storefront"
                  className="w-full h-[180px] object-cover"
                />
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Right Column: Store Card, Day-by-Day Hours & Landmarks (Span 4) */}
        <div className="lg:col-span-4 space-y-4">
          <ScrollReveal>
            <div className="rounded-2xl bg-white border border-ink-200 shadow-card p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-bold uppercase tracking-wider text-[#0B6E69]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Licensed Premises
                  </span>
                  <h2 className="font-display text-lg font-extrabold text-[#0F172A] mt-0.5">
                    {store.name}
                  </h2>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] border border-[#86EFAC] text-[#15803D] text-[10.5px] font-bold">
                  Open
                </span>
              </div>

              <div className="rounded-xl bg-[#F5F8F8] border border-ink-200/80 p-3 text-xs text-ink-700 leading-relaxed">
                {fullAddress}
                <button
                  type="button"
                  onClick={handleCopyAddress}
                  className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B6E69] hover:underline"
                >
                  {copiedAddr ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copiedAddr ? 'Address copied' : 'Copy full address'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="rounded-lg bg-[#F5F8F8] p-2.5 border border-ink-200/70">
                  <div className="text-ink-400 font-semibold">Form 20</div>
                  <div className="font-mono font-bold text-[#0F172A] mt-0.5 break-all">
                    {store.form20Number}
                  </div>
                </div>
                <div className="rounded-lg bg-[#F5F8F8] p-2.5 border border-ink-200/70">
                  <div className="text-ink-400 font-semibold">Form 21</div>
                  <div className="font-mono font-bold text-[#0F172A] mt-0.5 break-all">
                    {store.form21Number}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2 border-t border-ink-100">
                <img
                  src={store.pharmacist.photoUrl}
                  alt={store.pharmacist.name}
                  className="w-11 h-12 rounded-lg object-cover object-top border border-ink-200"
                />
                <div className="text-xs leading-tight min-w-0">
                  <div className="font-bold text-[#0F172A] flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-[#0B6E69]" />
                    {store.pharmacist.name}
                  </div>
                  <div className="text-[#475569] mt-0.5">{store.pharmacist.qualification}</div>
                  <div className="font-mono text-[10.5px] text-[#0B6E69] font-semibold">
                    {store.pharmacist.uppcId}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <MagneticButton
                  onClick={() => (window.location.href = `tel:${store.phone.replace(/\s+/g, '')}`)}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#0B6E69] hover:bg-[#074F4B] text-white text-xs font-bold transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  Call Desk
                </MagneticButton>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#0F172A] hover:bg-ink-800 text-white text-xs font-bold transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  Navigate
                </a>
              </div>
            </div>
          </ScrollReveal>

          {/* Day-by-Day Opening Hours */}
          <ScrollReveal delay={0.06}>
            <div className="rounded-2xl bg-white border border-ink-200 shadow-card p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#0B6E69]" />
                <h3 className="font-display text-sm font-bold text-[#0F172A]">
                  Day-by-Day Opening Hours
                </h3>
              </div>
              <div className="divide-y divide-ink-100 text-xs">
                {store.hours.map((h) => {
                  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' })
                  const isToday = h.day === todayName
                  return (
                    <div
                      key={h.day}
                      className={`py-2 px-2 rounded-lg flex items-center justify-between gap-2 ${
                        isToday ? 'bg-[#E6F4F3]/75 font-semibold' : ''
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#0F172A]">{h.day}</span>
                        {isToday && (
                          <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-[#0B6E69] text-white font-bold">
                            Today
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-[#074F4B] text-[11px] whitespace-nowrap tnum">
                        {h.time}
                      </span>
                    </div>
                  )
                })}
              </div>
              <div className="text-[11px] text-[#475569] bg-[#F5F8F8] rounded-lg px-3 py-2 border border-ink-100">
                Emergency Night Bell Window: <span className="font-mono font-semibold text-[#0F172A]">11:00 PM – 07:30 AM</span> (ICU &amp; life-saving Rx only)
              </div>
            </div>
          </ScrollReveal>

          {/* Nearby Landmarks */}
          <ScrollReveal delay={0.1}>
            <div className="rounded-2xl bg-white border border-ink-200 shadow-card p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Landmark className="w-4 h-4 text-[#0B6E69]" />
                <h3 className="font-display text-sm font-bold text-[#0F172A]">Nearby Landmarks</h3>
              </div>
              <div className="space-y-2">
                {store.landmarksNearby.map((lm) => (
                  <div
                    key={lm.name}
                    className="flex items-center justify-between gap-2 rounded-xl bg-[#F5F8F8] border border-ink-100 px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Building2 className="w-3.5 h-3.5 text-[#0B6E69] shrink-0" />
                      <span className="font-medium text-ink-800 truncate">{lm.name}</span>
                    </div>
                    <span className="font-mono text-[10.5px] text-ink-500 shrink-0 tnum">
                      {lm.distance} • {lm.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </main>
  )
}
