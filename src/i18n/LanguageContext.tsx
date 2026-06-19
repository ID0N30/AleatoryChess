import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import type { Locale } from './translations'
import { t as translate } from './translations'

interface LanguageContextType {
  locale: Locale
  setLocale: (l: Locale) => void
  toggleLocale: () => void
  t: (key: string, params?: Record<string, string>) => string
}

const LanguageContext = createContext<LanguageContextType | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>('en')

  const toggleLocale = useCallback(() => {
    setLocale(prev => (prev === 'en' ? 'es' : 'en'))
  }, [])

  const tFn = useCallback(
    (key: string, params?: Record<string, string>) => translate(locale, key, params),
    [locale]
  )

  return (
    <LanguageContext value={{ locale, setLocale, toggleLocale, t: tFn }}>
      {children}
    </LanguageContext>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}
