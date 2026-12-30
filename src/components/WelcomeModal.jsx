import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MapPin,
  Navigation,
  ShieldCheck,
  Smartphone,
  CheckCircle2,
  X,
  ArrowRight,
  Building2,
} from 'lucide-react'
import { LUCKNOW_LOCATIONS } from '../data/storeProfile'

export function WelcomeModal({
  isOpen,
  onClose,
  selectedLocation,
  setSelectedLocation,
  userProfile,
  setUserProfile,
  store,
}) {
  const [step, setStep] = useState('location') // 'location' | 'otp'
  const [pinInput, setPinInput] = useState(selectedLocation.pincode)
  const [detecting, setDetecting] = useState(false)
  const [phone, setPhone] = useState(userProfile?.phone || '')
  const [otpSent, setOtpSent] = useState(false)
  const [otp, setOtp] = useState('')
  const [error, setError] = useState('')

  const handleAutoDetect = () => {
    setDetecting(true)
    setError('')
    setTimeout(() => {
      const nearest = LUCKNOW_LOCATIONS[0] // Hazratganj, 226001
      setSelectedLocation(nearest)
      setPinInput(nearest.pincode)
      setDetecting(false)
    }, 650)
  }

  const handlePinApply = () => {
    const clean = pinInput.trim()
    if (!/^\d{6}$/.test(clean)) {
      setError('Enter a valid 6-digit PIN code (e.g. 226001).')
      return
    }
    setError('')
    const match = LUCKNOW_LOCATIONS.find((l) => l.pincode === clean)
    if (match) {
      setSelectedLocation(match)
    } else {
      setSelectedLocation({
        id: `custom-${clean}`,
        area: 'Lucknow Region',
        pincode: clean,
        distanceKm: 6.8,
        eta: 'Approx. 20 min',
      })
    }
  }

  const handleSendOtp = () => {
    const digits = phone.replace(/\D/g, '')
    if (digits.length !== 10) {
      setError('Enter a 10-digit Indian mobile number to simulate OTP.')
      return
    }
    setError('')
    setOtpSent(true)
    setOtp('4821')
  }

  const handleVerifyOtp = () => {
    if (otp.trim().length < 4) {
      setError('Enter the 4-digit demo OTP shown above.')
      return
    }
    setError('')
    setUserProfile({ phone: phone.replace(/\D/g, ''), verified: true })
    onClose()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 no-print"
          role="dialog"
          aria-modal="true"
          aria-labelledby="welcome-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-ink-950/60 backdrop-blur-sm"
          />

          {/* Modal / Bottom Sheet on mobile */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="relative w-full sm:max-w-[460px] rounded-t-2xl sm:rounded-2xl bg-white shadow-popover overflow-hidden border border-ink-200"
          >
            {/* Mobile sheet handle */}
            <div className="sm:hidden flex justify-center pt-2.5 pb-1">
              <div className="w-10 h-1 rounded-full bg-ink-200" />
            </div>

            {/* Header strip */}
            <div className="px-5 pt-4 pb-3.5 bg-gradient-to-br from-brand-700 to-ink-900 text-white relative">
              <button
                type="button"
                onClick={onClose}
                className="absolute top-3.5 right-3.5 p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/90 transition-colors"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-300/30 text-emerald-200 text-[10.5px] font-semibold mb-2">
                <ShieldCheck className="w-3 h-3" />
                <span>UP FSDA Order {store.fsdaOrderRef}</span>
              </div>
              <h2 id="welcome-modal-title" className="font-display text-lg font-bold tracking-tight">
                {store.name}
              </h2>
              <p className="text-xs text-brand-100/90 mt-0.5">
                {store.addressLine2}, {store.city} – {store.pincode}
              </p>

              {/* Step pills */}
              <div className="mt-3.5 inline-flex p-0.5 rounded-lg bg-white/10 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setStep('location')
                    setError('')
                  }}
                  className={`px-3 py-1 rounded-md transition-colors ${
                    step === 'location' ? 'bg-white text-ink-900' : 'text-white/80 hover:text-white'
                  }`}
                >
                  1. Set Location
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep('otp')
                    setError('')
                  }}
                  className={`px-3 py-1 rounded-md transition-colors ${
                    step === 'otp' ? 'bg-white text-ink-900' : 'text-white/80 hover:text-white'
                  }`}
                >
                  2. Quick Login (Optional)
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-5 space-y-4">
              {step === 'location' ? (
                <>
                  <button
                    type="button"
                    onClick={handleAutoDetect}
                    disabled={detecting}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-brand-200 bg-brand-50/70 hover:bg-brand-50 text-brand-800 transition-colors"
                  >
                    <span className="inline-flex items-center gap-2.5 text-sm font-semibold">
                      <Navigation className={`w-4 h-4 ${detecting ? 'animate-pulse' : ''}`} />
                      {detecting ? 'Detecting GPS location…' : 'Use current location (Hazratganj)'}
                    </span>
                    <span className="text-[11px] font-mono bg-white px-2 py-0.5 rounded border border-brand-200">
                      Auto
                    </span>
                  </button>

                  <div>
                    <label className="block text-[11.5px] font-semibold text-ink-600 mb-1.5">
                      Or enter Lucknow PIN code manually
                    </label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <MapPin className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={pinInput}
                          onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                          placeholder="e.g. 226001"
                          className="w-full pl-9 pr-3 py-2 rounded-xl border border-ink-200 text-sm font-mono focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handlePinApply}
                        className="px-4 py-2 rounded-xl bg-ink-900 text-white text-xs font-semibold hover:bg-brand-700 transition-colors"
                      >
                        Apply
                      </button>
                    </div>
                  </div>

                  {/* Quick Lucknow presets */}
                  <div>
                    <div className="text-[11px] font-semibold text-ink-400 uppercase tracking-wider mb-1.5">
                      Quick Select Locality
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {LUCKNOW_LOCATIONS.slice(0, 6).map((loc) => {
                        const active = selectedLocation.id === loc.id
                        return (
                          <button
                            key={loc.id}
                            type="button"
                            onClick={() => {
                              setSelectedLocation(loc)
                              setPinInput(loc.pincode)
                            }}
                            className={`flex items-center justify-between px-2.5 py-2 rounded-lg border text-xs transition-colors ${
                              active
                                ? 'bg-brand-50 border-brand-400 text-brand-900 font-semibold'
                                : 'bg-white border-ink-200 text-ink-700 hover:border-ink-300'
                            }`}
                          >
                            <span className="truncate">{loc.area}</span>
                            <span className="font-mono text-[10px] text-ink-400 ml-1">{loc.distanceKm}km</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="rounded-xl bg-ink-50 border border-ink-200/80 p-3 flex items-start gap-2.5 text-xs text-ink-600">
                    <Building2 className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                    <div>
                      Demo OTP sign-in only keeps your Counter List preferences on this device.{' '}
                      <span className="font-semibold text-ink-800">No orders, payments, or prescriptions</span> are collected online.
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11.5px] font-semibold text-ink-600 mb-1.5">
                      Mobile Number (optional)
                    </label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Smartphone className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="tel"
                          maxLength={10}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                          placeholder="98390XXXXX"
                          className="w-full pl-9 pr-3 py-2 rounded-xl border border-ink-200 text-sm font-mono focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        className="px-3.5 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 transition-colors shrink-0"
                      >
                        {otpSent ? 'Resend' : 'Send OTP'}
                      </button>
                    </div>
                  </div>

                  {otpSent && (
                    <div className="space-y-2">
                      <div className="text-[11.5px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-1.5 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Demo OTP pre-filled: <strong className="font-mono">4821</strong></span>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={4}
                          value={otp}
                          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                          placeholder="4-digit OTP"
                          className="flex-1 px-3 py-2 rounded-xl border border-ink-200 text-sm font-mono tracking-widest focus:outline-none focus:border-brand-500"
                        />
                        <button
                          type="button"
                          onClick={handleVerifyOtp}
                          className="px-4 py-2 rounded-xl bg-ink-900 text-white text-xs font-semibold hover:bg-brand-700 transition-colors"
                        >
                          Verify
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}

              {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}

              {/* Footer actions */}
              <div className="pt-2 border-t border-ink-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs font-semibold text-ink-500 hover:text-ink-900 underline underline-offset-2 transition-colors"
                >
                  Skip — View as Drug Inspector
                </button>
                <button
                  type="button"
                  onClick={step === 'location' ? onClose : handleVerifyOtp}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 transition-colors"
                >
                  <span>{step === 'location' ? 'Continue to Portal' : 'Enter Portal'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
