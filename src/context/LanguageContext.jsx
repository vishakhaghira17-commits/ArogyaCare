import React, { createContext, useContext, useEffect, useState } from 'react'
import { translations, CATEGORY_LABELS } from '../i18n/translations'

const LanguageContext = createContext({
  lang: 'en',
  setLang: () => {},
  showLangPrompt: true,
  closeLangPrompt: () => {},
  t: (k) => k,
  getLabel: (v) => v,
})

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      return localStorage.getItem('arogyacare_lang') === 'hi' ? 'hi' : 'en'
    } catch {
      return 'en'
    }
  })

  // Always true on fresh load or browser refresh (F5) — NOT persisted across reloads!
  const [showLangPrompt, setShowLangPrompt] = useState(true)

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const setLang = (next) => {
    const clean = next === 'hi' ? 'hi' : 'en'
    setLangState(clean)
    setShowLangPrompt(false)
    try {
      localStorage.setItem('arogyacare_lang', clean)
    } catch { /* ignore */ }
  }

  const closeLangPrompt = () => setShowLangPrompt(false)

  const t = (key) => translations[lang]?.[key] ?? translations.en[key] ?? key
  const getLabel = (value) => CATEGORY_LABELS[lang]?.[value] ?? value

  return (
    <LanguageContext.Provider value={{ lang, setLang, showLangPrompt, closeLangPrompt, t, getLabel }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
