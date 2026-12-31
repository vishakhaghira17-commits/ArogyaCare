import React, { createContext, useContext, useEffect, useState } from 'react'
import { INITIAL_STORE_PROFILE } from '../data/storeProfile'

const STORAGE_KEY = 'arogyacare_store_profile_v1'
const StoreProfileContext = createContext(null)

/**
 * Resize an uploaded image on an offscreen <canvas> (max 360px longest side, JPEG quality 0.8)
 * so phone photos stay tiny (~15-30 KB) and safely fit inside localStorage.
 */
export function compressImageToDataUrl(file, maxSide = 360, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read image file.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('File is not a valid image.'))
      img.onload = () => {
        let { width, height } = img
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width)
            width = maxSide
          } else {
            width = Math.round((width * maxSide) / height)
            height = maxSide
          }
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.fillStyle = '#FFFFFF'
        ctx.fillRect(0, 0, width, height)
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

function loadProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return INITIAL_STORE_PROFILE
    const parsed = JSON.parse(raw)
    return {
      ...INITIAL_STORE_PROFILE,
      ...parsed,
      pharmacist: {
        ...INITIAL_STORE_PROFILE.pharmacist,
        ...(parsed.pharmacist || {}),
      },
    }
  } catch {
    return INITIAL_STORE_PROFILE
  }
}

export function StoreProfileProvider({ children }) {
  const [store, setStore] = useState(loadProfile)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
    } catch { /* ignore quota */ }
  }, [store])

  const updateStore = (patch) => {
    setStore((prev) => ({
      ...prev,
      ...patch,
      pharmacist: patch.pharmacist
        ? { ...prev.pharmacist, ...patch.pharmacist }
        : prev.pharmacist,
    }))
  }

  const resetStoreProfile = () => {
    setStore(INITIAL_STORE_PROFILE)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_STORE_PROFILE))
    } catch { /* ignore */ }
  }

  const effectivePhotoUrl = store.pharmacistPhoto || store.pharmacist?.photoUrl || '/pharmacist-arvind.jpg'

  return (
    <StoreProfileContext.Provider
      value={{
        store: {
          ...store,
          pharmacist: {
            ...store.pharmacist,
            photoUrl: effectivePhotoUrl,
          },
        },
        updateStore,
        resetStoreProfile,
      }}
    >
      {children}
    </StoreProfileContext.Provider>
  )
}

export function useStoreProfile() {
  const ctx = useContext(StoreProfileContext)
  if (!ctx) throw new Error('useStoreProfile must be used inside StoreProfileProvider')
  return ctx
}
