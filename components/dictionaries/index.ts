import { en, TranslationKeys } from './en'
import { es } from './es'
import { fr } from './fr'
import { ar } from './ar'

export type Locale = 'en' | 'es' | 'fr' | 'ar'

export const dictionaries: Record<Locale, TranslationKeys> = {
  en,
  es,
  fr,
  ar,
}

export const getDir = (locale: Locale): 'ltr' | 'rtl' => {
  return locale === 'ar' ? 'rtl' : 'ltr'
}

export { en, es, fr, ar }
export type { TranslationKeys }
