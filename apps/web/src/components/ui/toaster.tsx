import React from 'react'
import {
  ToastProvider,
  ToastViewport,
  Toast,
  ToastTitle,
  ToastDescription,
  ToastClose,
} from './toast'
import { useToast } from '@/hooks/use-toast'

/**
 * Renders toasts from the use-toast hook using Radix UI primitives.
 * Mount this once near your app root (e.g. in App.tsx or main.tsx).
 */
const Toaster: React.FC = () => {
  const { toasts, dismiss } = useToast()

  return (
    <ToastProvider>
      {toasts.map((t) => (
        <Toast
          key={t.id}
          open={t.open}
          onOpenChange={(open) => {
            if (!open) dismiss(t.id)
          }}
          // pass variant if provided in toast props
          {...(t as any)}
        >
          {t.title && <ToastTitle>{t.title}</ToastTitle>}
          {t.description && <ToastDescription>{t.description}</ToastDescription>}
          {t.action && t.action}
          <ToastClose />
        </Toast>
      ))}

      <ToastViewport />
    </ToastProvider>
  )
}

export default Toaster
