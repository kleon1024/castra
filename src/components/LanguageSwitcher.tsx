'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Globe } from 'lucide-react'
import { Language, setLanguage, detectLanguage } from '@/lib/i18n'

interface LanguageSwitcherProps {
  onLanguageChange: (lang: Language) => void
  currentLanguage: Language
}

export function LanguageSwitcher({ onLanguageChange, currentLanguage }: LanguageSwitcherProps) {
  const toggleLanguage = () => {
    const newLang: Language = currentLanguage === 'en' ? 'zh' : 'en'
    setLanguage(newLang)
    onLanguageChange(newLang)
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleLanguage}
      className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
    >
      <Globe className="h-4 w-4" />
      <span className="text-sm font-medium">
        {currentLanguage === 'en' ? '中文' : 'EN'}
      </span>
    </Button>
  )
}