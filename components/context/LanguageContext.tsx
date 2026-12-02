'use client'

/**
 * @deprecated Replaced by next-intl (i18n/routing.ts). This client-only context
 * stored the language in localStorage, so the server always rendered English
 * first. Kept as a reference for how a hand-rolled i18n context works.
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { Locale, dictionaries, getDir, TranslationKeys } from '@/components/dictionaries'

interface LanguageContextType {
  locale: Locale
  setLocale: (locale: Locale) => void
  dir: 'ltr' | 'rtl'
  t: (keyPath: string) => string
  dictionary: TranslationKeys
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

const STORAGE_KEY = 'app_language_preference'

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>('en')
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
    const savedLocale = localStorage.getItem(STORAGE_KEY) as Locale | null
    if (savedLocale && dictionaries[savedLocale]) {
      setLocaleState(savedLocale)
    }
  }, [])

  const setLocale = (newLocale: Locale) => {
    if (!dictionaries[newLocale]) return
    setLocaleState(newLocale)
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, newLocale)
      const currentDir = getDir(newLocale)
      document.documentElement.dir = currentDir
      document.documentElement.lang = newLocale
    }
  }

  useEffect(() => {
    if (isMounted) {
      const currentDir = getDir(locale)
      document.documentElement.dir = currentDir
      document.documentElement.lang = locale
    }
  }, [locale, isMounted])

  const dictionary = dictionaries[locale] || dictionaries.en

  // Translation helper function resolving dot paths (e.g. 'header.title')
  const t = (keyPath: string): string => {
    const keys = keyPath.split('.')
    let current: any = dictionary
    for (const key of keys) {
      if (current && typeof current === 'object' && key in current) {
        current = current[key]
      } else {
        // Fallback to English dictionary if key not found
        let fallback: any = dictionaries.en
        for (const fbKey of keys) {
          if (fallback && typeof fallback === 'object' && fbKey in fallback) {
            fallback = fallback[fbKey]
          } else {
            return keyPath
          }
        }
        return typeof fallback === 'string' ? fallback : keyPath
      }
    }
    return typeof current === 'string' ? current : keyPath
  }

  const dir = getDir(locale)

  return (
    <LanguageContext.Provider value={{ locale, setLocale, dir, t, dictionary }}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useTranslation = (): LanguageContextType => {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useTranslation must be used within a LanguageProvider')
  }
  return context
}
