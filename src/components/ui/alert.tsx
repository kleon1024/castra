"use client"

import { ReactNode } from 'react'
import { AlertCircle, CheckCircle, Info } from 'lucide-react'

type Variant = 'success' | 'error' | 'warning' | 'info'

interface AlertProps {
  variant?: Variant
  title?: string
  children?: ReactNode
  onClose?: () => void
}

const styles: Record<Variant, string> = {
  success: 'bg-green-50 border-green-200 text-green-800',
  error: 'bg-red-50 border-red-200 text-red-800',
  warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
  info: 'bg-blue-50 border-blue-200 text-blue-800',
}

const icons: Record<Variant, JSX.Element> = {
  success: <CheckCircle className="w-4 h-4" />,
  error: <AlertCircle className="w-4 h-4" />,
  warning: <AlertCircle className="w-4 h-4" />,
  info: <Info className="w-4 h-4" />,
}

export function Alert({ variant = 'info', title, children, onClose }: AlertProps) {
  return (
    <div className={`flex items-start gap-2 border rounded-md px-3 py-2 ${styles[variant]}`}>
      <div className="mt-0.5">{icons[variant]}</div>
      <div className="flex-1 text-sm">
        {title && <div className="font-medium mb-0.5">{title}</div>}
        {children}
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="text-current/60 hover:text-current ml-2"
          aria-label="Close"
        >
          ×
        </button>
      )}
    </div>
  )
}

